// ===== HOSPITAL: cool clean mint/white interior. Ward with curtained beds and glowing monitors, corridor, reception + orange waiting chairs, ambulance bay outside under an overcast afternoon.
defSet('hospital',{title:'Hospital',desc:'Clean mint-and-white hospital: ward with curtained beds and live monitors, nurses station, corridor, reception with orange waiting chairs, ambulance bay outside under soft overcast light.',
 pal:['#bfeede mint','#f7fafa clinic white','#cfe4f4 pale blue','#c8ced6 chrome','#f2802a warm orange'],
 mood:{sun:0xeef2f4,si:1.15,sd:[-.3,.75,.45],h:2.05,hc:0xeef6f8,hg:0xb8c4c0,fog:0xd6dee2,fn:60,ff:340,tint:[.99,1.01,1.02],css:'saturate(1.12) contrast(1.05) brightness(1.04)',warm:'rgba(200,240,235,.05)',leak:0,rays:0},
 sky:{top:0x8a98a8,mid:0xb6c2cc,hor:0xdfe5e8,sun:[-.3,.75,.45],sunC:0xf4f4f0,glow:.25,cl:{cover:.82,cover2:.7,speed:.7,scale:1.3,shade:0x9aa4b0,c:0xe8ecf0,soft:.3},
  ranges:[{c:0x9aa8b0,h:40,r:640,rough:.7},{c:0x8a9a90,h:26,r:560,rough:1}]},
 weather:null},(S,P)=>{
 const B=new Bld(),H=3.6,RZ=-1,RD=26;
 const mint=LM(0xcfeee0),white=LM(0xf6f9f9),pale=LM(0xd6e8f4),chrome=GL(0xd0d6de,.2,.85),orange=GL(0xf2802a,.35,.05),wood=LM(0xd8b68a,{map:TX.wood}),dark=LM(0x2e3440);
 // ---------- glossy vinyl floor with ceiling-light reflections ----------
 const fu=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{}]);
 const floorM=new THREE.ShaderMaterial({fog:true,uniforms:fu,
  vertexShader:'#include <fog_pars_vertex>\nvarying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:`#include <fog_pars_fragment>
varying vec3 wp;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=wp.xz;bool ward=q.x>-6.&&q.y<4.,cor=q.x>-6.&&q.y>=4.;
 vec3 base=ward?vec3(.56,.74,.68):cor?vec3(.66,.71,.74):vec3(.72,.76,.79);float sp=h2(floor(q*40.));base*=.94+.1*sp;base*=.96+.06*n2(q*.8);
 vec2 tf=fract(q/2.);if(!cor)base*=mix(.9,1.,step(.008,tf.x)*step(.008,tf.y));
 if(cor&&abs(q.y-6.)<.12)base=vec3(.3,.7,.62);if(!ward&&!cor&&abs(q.x+18.)<.12&&q.y>-2.)base=vec3(.3,.7,.62);if(!ward&&!cor&&abs(q.y-6.)<.12&&q.x>-18.)base=vec3(.95,.55,.2);
 vec3 v=normalize(cameraPosition-wp),r=reflect(-v,vec3(0.,1.,0.));vec3 refl=vec3(.8,.86,.88);
 if(r.y>.002){float tc=(${H.toFixed(2)}-wp.y)/r.y;vec3 cp=wp+r*tc;if(cp.z>12.||cp.z<-14.||cp.x>30.||cp.x<-30.)refl=vec3(.8,.86,.9);else{vec2 pc=vec2(fract(cp.x/3.),fract(cp.z/3.5));float pan=smoothstep(.12,.1,abs(pc.x-.5))*smoothstep(.2,.17,abs(pc.y-.5));refl=mix(vec3(.85,.9,.92),vec3(1.5,1.6,1.65),pan);}}
 float fres=.1+.9*pow(1.-max(dot(vec3(0.,1.,0.),v),0.),4.);vec3 col=base*(1.-fres*.45)+refl*fres*.42;gl_FragColor=vec4(col,1.);
#include <fog_fragment>
}`});
 {const m=new THREE.Mesh(new THREE.PlaneGeometry(60,RD).rotateX(-PI/2),floorM);m.position.set(0,.006,RZ);P.add(m);}
 // ---------- building shell ----------
 const ceilT=ctex(256,256,(x,w,h)=>{x.fillStyle='#f2f5f5';x.fillRect(0,0,w,h);x.strokeStyle='#d4dadc';x.lineWidth=3;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,h);x.stroke();x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke();}speck(x,w,h,500,['#dde2e4'],1,2,.3,.6);},[1,1]);
 const nw=[.75,6.25,11.75,17.25,22.75].map(a=>['n',a,2.35,2.6,1.3]);
 const sh=room(P,{w:60,d:RD,h:H,x:0,z:RZ,t:.3,floor:LM(0xdfe6e8),wall:white,ceil:LM(0xffffff,{map:rep(ceilT,30,13)}),frame:LM(0xb8c2c8),
  win:[['s',-25,1.9,6,2.6],['s',-11,1.9,6,2.6],['e',7,1.9,3,2],['e',-8,1.9,6,1.8],['w',-9,1.9,6,2.4],...nw],door:['s',-18,3.2,2.8]});sh.done(P,INK1,[]);
 const glass=new THREE.MeshStandardMaterial({color:0xd8f0ff,roughness:.04,metalness:.1,transparent:true,opacity:.14,envMap:ENV,depthWrite:false});
 for(const x of[-25,-11])B.box(6,2.6,.03,glass,[x,1.9,12.15]);for(const a of[-1,1])B.box(1.55,2.8,.04,glass,[-18+a*.8,1.4,12.05]);B.box(3.4,.35,.4,LM(0xb8c2c8),[-18,2.95,12.1]);
 // internal walls (mint), with openings
 const iw=(x0,z0,x1,z1,m=mint)=>{const L=Math.hypot(x1-x0,z1-z0);B.box(x1===x0?.14:L,H,x1===x0?L:.14,m,[(x0+x1)/2,H/2,(z0+z1)/2]);};
 iw(-6,-14,-6,4.4);iw(-6,7.6,-6,12);iw(-6,4,5.5,4);iw(8,4,16.5,4);iw(19,4,30,4);iw(-6,8,30,8,pale);
 for(const[x0,x1]of[[5.5,8],[16.5,19]])B.box(x1-x0,.8,.14,mint,[(x0+x1)/2,H-.4,4]);B.box(.14,.8,3.2,mint,[-6,H-.4,6]);
 // handrails, bumper strips, wainscot
 for(const z of[7.9])for(let x=-5.5;x<30;x+=7){B.box(6.2,.05,.06,wood,[x+3,.92,z]);B.box(6.2,.16,.03,pale,[x+3,.3,z]);}
 B.box(36,1.1,.03,pale,[12,.55,-13.83]);
 // corridor doors (closed, with narrow windows), icons, sanitizers, extinguisher
 const doorM=LM(0xe8d2b0,{map:TX.wood}),kick=GL(0xc8ced6,.3,.8),dwin=GL(0x9ac0d8,.1,.3);
 const icon=(bg,k)=>ctex(128,128,(x,w,h)=>{x.fillStyle=bg;x.beginPath();x.roundRect(4,4,120,120,22);x.fill();x.fillStyle='#fff';if(k===0){x.fillRect(52,24,24,80);x.fillRect(24,52,80,24);}if(k===1){x.beginPath();x.moveTo(64,100);x.bezierCurveTo(0,60,30,10,64,40);x.bezierCurveTo(98,10,128,60,64,100);x.fill();}
  if(k===2){x.beginPath();x.moveTo(24,64);x.lineTo(70,24);x.lineTo(70,48);x.lineTo(104,48);x.lineTo(104,80);x.lineTo(70,80);x.lineTo(70,104);x.fill();}if(k===3){x.beginPath();x.arc(64,40,16,0,7);x.fill();x.fillRect(48,60,32,46);}});
 const ICN=[icon('#2aa88a',0),icon('#4a8ad8',1),icon('#2aa88a',2),icon('#f2802a',3),icon('#4a8ad8',0)].map(t=>LM(0xffffff,{map:t}));
 for(let i=0;i<6;i++){const x=-2+i*5.6;B.box(1.2,2.2,.06,doorM,[x,1.1,7.9]);B.box(.2,.9,.07,dwin,[x+.3,1.5,7.89]);B.box(1.2,.25,.07,kick,[x,.15,7.89]);B.box(.06,.06,.2,chrome,[x-.45,1.05,7.82]);B.box(1.36,2.3,.04,LM(0xb8c2c8),[x,1.15,7.95]);
  B.box(.3,.3,.03,ICN[i%5],[x+.95,1.7,7.9]);if(i%2)B.box(.12,.22,.1,white,[x-1.5,1.3,7.85]);}
 B.cyl(.11,.11,.5,GL(0xd8283a,.3),[29.4,.5,7.6]);B.box(.35,.6,.1,ICN[3],[29.7,1.6,6]);
 // ceiling light panels
 const lightM=new THREE.MeshBasicMaterial({color:new THREE.Color(1.55,1.62,1.68)});for(let x=-28.5;x<30;x+=3)for(let z=-12.25;z<12;z+=3.5)B.box(.62,.04,1.2,lightM,[x,H-.02,z]);
 // ---------- the ward: curtained beds, monitors, IV poles, lockers ----------
 const ecgT=ctex(512,128,(x,w,h)=>{x.fillStyle='#04120e';x.fillRect(0,0,w,h);x.strokeStyle='rgba(60,255,160,.15)';x.lineWidth=1;for(let i=0;i<w;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();}
  x.strokeStyle='#4dffa0';x.lineWidth=4;x.beginPath();for(let i=0;i<=w;i++){const p=i%128;let y=40;if(p>50&&p<56)y=40-(p-50)*5;else if(p>=56&&p<62)y=10+(p-56)*9;else if(p>=62&&p<66)y=64-(p-62)*6;else if(p>80&&p<96)y=40-Math.sin((p-80)/16*PI)*6;x.lineTo(i,y);}x.stroke();
  x.strokeStyle='#40d8ff';x.lineWidth=3;x.beginPath();for(let i=0;i<=w;i++)x.lineTo(i,92+Math.sin(i*.1)*8);x.stroke();x.fillStyle='#ffd040';for(let i=0;i<4;i++)x.fillRect(i*128+100,104,10+i*3,12);},[1,1]);
 const scrM=new THREE.MeshBasicMaterial({map:ecgT,color:new THREE.Color(1.3,1.3,1.3)});
 const sheet=LM(0xf8fbfb),blanket=[LM(0xa8d8f0),LM(0xbfeede),LM(0xa8d8f0)],curtM=new THREE.MeshLambertMaterial({color:0xa8e0cc,side:THREE.DoubleSide}),curt2=new THREE.MeshLambertMaterial({color:0xc4dcf0,side:THREE.DoubleSide});
 const curtG=(L)=>{const g=new THREE.PlaneGeometry(L,2.5,Math.ceil(L*8),1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*9)*.06);g.computeVertexNormals();return g;};
 const bed=(x,zh,f,k)=>{const z=zh+f*1.05;// f: +1 head at north wall (bed extends +z), -1 head at south wall
  B.box(.95,.12,2.05,chrome,[x,.55,z]);B.box(.9,.18,1.95,sheet,[x,.7,z]);B.box(.92,.06,1.3,blanket[k%3],[x,.81,z+f*.3]);B.box(.94,.3,.04,blanket[k%3],[x,.65,z+f*.94]);B.box(.65,.14,.38,sheet,[x,.86,zh+f*.32],[f*.25,0,0]);
  B.box(.95,.55,.06,pale,[x,.9,zh+f*.03]);B.box(.95,.35,.06,pale,[x,.75,zh+f*2.07]);for(const s of[-.5,.5]){B.box(.03,.25,.9,chrome,[x+s,.88,z-f*.25]);for(const e of[-.85,.85])B.cyl(.07,.07,.05,dark,[x+s*.8,.07,z+e],[0,0,PI/2],10);B.box(.04,.45,.04,chrome,[x+s*.8,.32,z+.85]);B.box(.04,.45,.04,chrome,[x+s*.8,.32,z-.85]);}
  B.box(1.2,.25,.06,pale,[x,1.55,zh+f*.03]);for(let i=0;i<3;i++)B.box(.12,.12,.03,[ICN[0],LM(0xd8f0ff),LM(0xd8283a)][i],[x-.35+i*.35,1.55,zh+f*.07]);
  // bedside cabinet, monitor on stand, IV pole, visitor chair
  B.box(.5,.8,.45,white,[x-1,.4,zh+f*.3]);B.box(.52,.04,.47,wood,[x-1,.82,zh+f*.3]);B.cyl(.06,.05,.14,LM(0x8ac8e8),[x-1.1,.91,zh+f*.25]);
  B.cyl(.025,.025,1.5,chrome,[x+.85,.75,zh+f*.35]);B.cyl(.22,.22,.04,dark,[x+.85,.04,zh+f*.35],null,5);B.box(.48,.36,.12,LM(0xe8ecee),[x+.85,1.6,zh+f*.37]);B.a(new THREE.PlaneGeometry(.4,.28),scrM,[x+.85,1.6,zh+f*.37+f*.065],[0,f>0?0:PI,0]);
  B.cyl(.018,.018,2,chrome,[x-.75,1,zh+f*.6]);B.box(.22,.04,.04,chrome,[x-.75,2,zh+f*.6]);B.box(.14,.22,.05,new THREE.MeshStandardMaterial({color:0xe8f4ff,transparent:true,opacity:.75,roughness:.1}),[x-.67,1.85,zh+f*.6]);B.cyl(.003,.003,.9,chrome,[x-.66,1.3,zh+f*.6]);
  B.box(.5,.06,.5,orange,[x-1,.46,zh+f*1.6]);B.box(.5,.5,.06,orange,[x-1.2,.72,zh+f*1.6],[0,PI/2,0]);for(const a of[-.2,.2])for(const b of[-.2,.2])B.box(.03,.44,.03,chrome,[x-1+a,.22,zh+f*1.6+b]);
  // curtain rail + curtains (partly drawn)
  const z0=zh,z1=zh+f*2.6;B.box(2.8,.04,.04,chrome,[x,3.3,z1]);B.box(.04,.04,2.6,chrome,[x-1.4,3.3,(z0+z1)/2]);B.box(.04,.04,2.6,chrome,[x+1.4,3.3,(z0+z1)/2]);
  const cm=k%2?curtM:curt2;B.a(curtG(1.5),cm,[x+1.4,2.03,zh+f*.8],[0,PI/2,0]);if(k%3!==1)B.a(curtG(1),cm,[x-1.4,2.03,zh+f*.55],[0,PI/2,0]);B.a(curtG(.7),cm,[x-1.05,2.03,z1],[0,0,0]);for(let i=0;i<10;i++)B.box(.02,.08,.02,chrome,[x+1.4,3.26,zh+f*(.1+i*.15)]);};
 const BX=[-1.5,4,9.5,15,20.5,26];BX.forEach((x,i)=>bed(x,-14,1,i));BX.forEach((x,i)=>bed(x,4,-1,i+1));
 // nurses station island
 {const x=12,z=-5;B.lat([[2.6,0],[2.6,1.1],[2.4,1.12],[2.4,0]],white,[x,0,z],null,40);B.lat([[2.66,1.1],[2.66,1.16],[2.2,1.16],[2.2,1.1]],wood,[x,0,z],null,40);B.cyl(2.62,2.62,.35,LM(0x8fd8c0),[x,.55,z],null,40,true);
  for(let i=0;i<4;i++){const a=i/4*2*PI+.4;B.box(.5,.32,.04,dark,[x+Math.sin(a)*1.7,1.32,z+Math.cos(a)*1.7],[0,a+PI,0]);B.a(new THREE.PlaneGeometry(.46,.28),scrM,[x+Math.sin(a)*1.67,1.32,z+Math.cos(a)*1.67],[0,a+PI,0]);B.box(.06,.25,.06,dark,[x+Math.sin(a)*1.72,1.06,z+Math.cos(a)*1.72]);
   B.box(.5,.06,.5,LM(0x3a4a5a),[x+Math.sin(a)*1.2,.55,z+Math.cos(a)*1.2]);B.cyl(.03,.03,.5,chrome,[x+Math.sin(a)*1.2,.28,z+Math.cos(a)*1.2]);}
  for(let i=0;i<6;i++)B.box(.05,.28,.22,[LM(0xf2c230),orange,LM(0x4a8ad8)][i%3],[x+.2+i*.06,1.3,z-1.7]);for(let i=0;i<5;i++)B.box(.06,.3,.22,[LM(0x4a8ad8),LM(0x2aa88a),orange,LM(0xd8283a),white][i],[x-.6+i*.08,1.28,z+1.9]);
  B.box(.4,1.2,.06,ICN[0],[x,3,z]);B.cyl(.01,.01,.6,chrome,[x,3.3,z]);}
 // equipment around the ward: crash cart, wheelchair, sink, linen trolley, plants
 const cart=(x,z,c)=>{B.box(.6,.9,.5,c,[x,.55,z]);for(let i=0;i<4;i++)B.box(.56,.02,.47,dark,[x,.25+i*.22,z+.0]);B.box(.64,.04,.54,chrome,[x,1.02,z]);for(const a of[-.25,.25])for(const b of[-.2,.2])B.cyl(.05,.05,.04,dark,[x+a,.05,z+b],[0,0,PI/2],8);};
 cart(29.2,-2,GL(0xd8283a,.35));cart(-5.4,-12,GL(0x4a8ad8,.35));cart(29.2,-9,LM(0xe8ecee));
 const wch=(x,z,ry)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c];for(const d of[-.3,.3]){B.a(new THREE.TorusGeometry(.3,.025,6,24),dark,Q(0,.32,d),[0,ry,0]);B.box(.04,.04,.5,chrome,Q(0,.5,d*.9),[0,ry+PI/2,0]);}
  B.box(.45,.05,.45,LM(0x3a4a5a),Q(.05,.5,0),[0,ry,0]);B.box(.05,.45,.45,LM(0x3a4a5a),Q(-.2,.75,0),[0,ry,0]);B.box(.3,.03,.4,dark,Q(.35,.15,0),[0,ry,0]);};
 wch(-3,6.8,0);wch(24,-9.5,1.2);
 B.box(1.2,.9,.55,white,[29.6,.45,-12.5]);B.cyl(.2,.18,.1,chrome,[29.6,.92,-12.5]);B.box(.4,.6,.05,GL(0xd8e4ec,.05,.9),[29.95,1.6,-12.5],[0,PI/2,0]);
 const plantM=LM(0x4a8a4a);const pot=(x,z,s=1)=>{B.cyl(.28*s,.22*s,.5*s,LM(0xf4f4f0),[x,.25*s,z]);for(let i=0;i<5;i++)B.sph(.2*s,plantM,[x+Math.sin(i*1.3)*.15*s,(.6+i*.12)*s,z+Math.cos(i*1.3)*.15*s]);};
 pot(-5.3,-13.3);pot(29.3,3.3);pot(-29,11);pot(-7,11.2,1.2);pot(-29,-13);pot(-7,-13,1.3);
 // ---------- lobby: reception, orange waiting chairs, screens, vending, water cooler ----------
 {const x=-22,z=-7;B.lat([[3.2,0],[3.2,1.1],[3.0,1.12],[3.0,0]].map(([a,b])=>[a,b]),white,[x,0,z],[0,0,0],40);B.cyl(3.22,3.22,.5,LM(0x8fd8c0),[x,.6,z],null,40,true);B.lat([[3.3,1.1],[3.3,1.16],[2.7,1.16],[2.7,1.1]],wood,[x,0,z],null,40);
  B.box(8,2.6,.1,LM(0xbfe8da),[-22,1.6,-13.8]);B.cyl(.9,.9,.06,LM(0xffffff),[-22,2.2,-13.72],[PI/2,0,0],32);B.box(.3,1.1,.07,LM(0x2aa88a),[-22,2.2,-13.68]);B.box(1.1,.3,.07,LM(0x2aa88a),[-22,2.2,-13.68]);
  for(let i=0;i<3;i++){const a=-.6+i*.6;B.box(.5,.34,.04,dark,[x+Math.sin(a)*2.5,1.38,z+Math.cos(a)*2.5],[0,a+PI,0]);B.a(new THREE.PlaneGeometry(.46,.3),scrM,[x+Math.sin(a)*2.47,1.38,z+Math.cos(a)*2.47],[0,a+PI,0]);B.box(.5,.06,.5,LM(0x3a4a5a),[x+Math.sin(a)*1.9,.55,z+Math.cos(a)*1.9]);}
  B.box(.4,.2,.3,LM(0xf2c230),[x+1.6,1.25,z+2.6]);B.sph(.18,GL(0xd8f0ff,.2),[x-1.8,1.3,z+2.4]);}
 for(let r=0;r<4;r++)for(let c=0;c<6;c++){const x=-26+c*.62,z=-.5+r*2.3;if(r===3&&c>3)continue;B.box(.52,.07,.5,orange,[x,.46,z]);B.box(.52,.5,.07,orange,[x,.76,z+.27],[-.12,0,0]);B.box(.04,.04,.4,chrome,[x+.29,.6,z]);}
 for(let r=0;r<4;r++){B.box(3.9,.06,.06,chrome,[-24.45,.38,-.5+r*2.3]);for(const a of[-1.6,1.6])B.box(.06,.4,.4,chrome,[-24.45+a,.2,-.5+r*2.3]);}
 for(let r=0;r<3;r++)for(let c=0;c<5;c++){const x=-15+c*.62,z=-1+r*2.3;B.box(.52,.07,.5,orange,[x,.46,z]);B.box(.52,.5,.07,orange,[x,.76,z+.27],[-.12,0,0]);}for(let r=0;r<3;r++)B.box(3.3,.06,.06,chrome,[-13.76,.38,-1+r*2.3]);
 B.cyl(.5,.5,.4,wood,[-19,.2,2],null,24);for(let i=0;i<4;i++)B.box(.3,.02,.4,[LM(0x4a8ad8),orange,LM(0x2aa88a),white][i],[-19+R(-.25,.25),.41+i*.02,2+R(-.2,.2)],[0,R(0,3),0]);
 B.box(1,1.9,.8,GL(0x2a3a4a,.3,.3),[-29.4,.95,4]);B.box(.08,1.5,.65,new THREE.MeshBasicMaterial({map:ctex(64,128,(x,w,h)=>{x.fillStyle='#101820';x.fillRect(0,0,w,h);for(let r=0;r<6;r++)for(let c=0;c<4;c++){x.fillStyle=['#f2802a','#d8283a','#2aa88a','#4a8ad8','#f2c230'][(r+c)%5];x.fillRect(4+c*15,6+r*20,10,14);}}),color:new THREE.Color(1.2,1.2,1.2)}),[-28.88,1.1,4],[0,0,0]);
 B.box(.4,1,.4,white,[-29.4,.5,1.4]);B.cyl(.17,.17,.45,new THREE.MeshStandardMaterial({color:0x8ad0ff,transparent:true,opacity:.6,roughness:.1}),[-29.4,1.23,1.4]);
 B.box(.06,1.1,1.9,dark,[-29.75,2.1,-3]);B.a(new THREE.PlaneGeometry(1.8,1),new THREE.MeshBasicMaterial({map:ctex(256,144,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#2aa88a');g.addColorStop(1,'#4a8ad8');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.arc(70,72,34,0,7);x.fill();x.fillRect(130,50,100,14);x.fillRect(130,76,70,14);})}),[-29.71,2.1,-3],[0,PI/2,0]);
 B.box(5,.02,3,LM(0x9ad8c8),[-18,.012,10]);
 // ---------- outside: canopy, ambulance bay, car park, other hospital blocks, trees ----------
 terra(P,{w:900,d:900,cx:0,cz:0,sx:160,sz:160,h:(x,z)=>{const r=Math.max(Math.abs(x)-110,0)+Math.max(z-120,0)+Math.max(-z-130,0);return Math.min(r*.12,22)+nz(x,z)*1.2*cl(r/30)-.05;},col:(x,z)=>nz(x*2,z*2)>.5?0x7a9a62:0x6a8e58,tex:TX.grass,rep:150});
 const asT=ctex(512,512,(x,w,h)=>{x.fillStyle='#5a5e62';x.fillRect(0,0,w,h);speck(x,w,h,2500,['#6a6e72','#4a4e52'],1,4,.2,.6);},[1,1]);const asM=LM(0xffffff,{map:rep(asT,30,12)});
 {const m=new THREE.Mesh(new THREE.PlaneGeometry(160,42).rotateX(-PI/2),asM);m.position.set(0,.015,34);m.receiveShadow=true;P.add(m);}
 B.box(64,.14,3,LM(0xffffff,{map:rep(TXS.pave,32,2)}),[0,.07,13.9]);for(const s of[-1,1])B.box(3,.14,40,LM(0xffffff,{map:rep(TXS.pave,2,20)}),[s*31.8,.07,-1]);B.box(66.6,.14,3,LM(0xffffff,{map:rep(TXS.pave,33,2)}),[0,.07,-15.8]);
 const yl=LM(0xf2c230),wl=LM(0xf4f4f0);for(let i=0;i<8;i++)B.box(.25,.01,4.5,yl,[-23+i*1.4,.03,20],[0,.6,0]);B.box(12,.01,.2,yl,[-18,.03,17.5]);B.box(12,.01,.2,yl,[-18,.03,22.5]);
 for(let x=10;x<56;x+=3.2)B.box(.12,.01,5,wl,[x,.03,30]);for(let x=10;x<56;x+=3.2)B.box(.12,.01,5,wl,[x,.03,42]);
 B.box(17,.3,10,LM(0xf4f6f6),[-18,4.4,18]);B.box(17.2,.4,.2,LM(0x2aa88a),[-18,4.4,23]);for(const a of[-8,8])for(const b of[13.6,22.4])B.cyl(.18,.18,4.3,chrome,[-18+a,2.15,b]);
 {const bo=GL(0xf2c230,.4);for(const x of[-28,-25,-22,-14,-11,-8,-4,0,4])B.cyl(.12,.12,.9,bo,[x,.5,14.8]);}
 // ambulance (rear doors toward the entrance)
 {const x=-18,z=19,Wt=GL(0xf8f8f6,.22,.1),Q=(a,y)=>[x,y,z+a];B.box(2.3,2.6,4.2,Wt,Q(-1.2,1.75));B.box(2.2,1.8,1.6,Wt,Q(1.7,1.35));B.box(2.15,.7,.9,Wt,Q(2.85,.95));B.box(2.1,.8,.06,GL(0x1a2a3a,.05,.5),Q(2.05,1.95),[-.35,0,0]);
  for(const s of[-1,1]){B.box(.05,.6,.9,GL(0x1a2a3a,.05,.5),[x+s*1.1,1.85,z+1.7]);B.box(.04,.35,4.2,LM(0x2a6ad8),[x+s*1.16,1.25,z-1.2]);for(let i=0;i<8;i++)B.box(.045,.3,.52,i%2?LM(0x2aa88a):LM(0xf2c230),[x+s*1.165,1.72,z-3.05+i*.52]);for(const a of[-2.3,1.9])B.cyl(.42,.42,.3,dark,[x+s*1,.42,z+a],[0,0,PI/2],16);}
  B.box(2.32,.04,.04,dark,Q(-3.31,1.75));B.box(.04,2.3,.04,dark,Q(-3.31,1.75));B.box(1.8,.2,.4,dark,Q(1.2,3.15));const lr=new THREE.MeshBasicMaterial({color:new THREE.Color(2.5,.2,.2)}),lb=new THREE.MeshBasicMaterial({color:new THREE.Color(.3,.6,3)});B.box(.8,.18,.38,lr,[x-.45,3.3,z+1.2]);B.box(.8,.18,.38,lb,[x+.45,3.3,z+1.2]);
  B.box(.3,.3,.04,LM(0x2a6ad8),Q(-3.32,2.2));B.box(.1,.3,.04,LM(0xffffff),Q(-3.33,2.2));B.box(.3,.1,.04,LM(0xffffff),Q(-3.33,2.2));}
 const beacons=[glow(P,[-18.45,3.35,20.2],0xff3030,2.4,.8),glow(P,[-17.55,3.35,20.2],0x3070ff,2.4,.8)];
 // cars
 const CC=[0xf4f4f4,0x2a2a2e,0x9aa0aa,0x2a4a8a,0x6a7a8a,0xd8d8d0,0x3a5a4a,0xf2802a].map(c=>GL(c,.22,.3)),cgl=GL(0x1a2a3a,.05,.5),tyre=LM(0x1a1a1a),hub=GL(0xd0d4dc,.3,.8);
 const car=(x,z,ry,ci)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c],R0=[0,ry,0],m=CC[ci%8];B.box(4.2,.62,1.8,m,Q(0,.62,0),R0);B.box(2.3,.6,1.6,m,Q(-.2,1.2,0),R0);B.box(2.34,.46,1.64,cgl,Q(-.2,1.2,0),R0);
  for(const a of[-1.35,1.35])for(const d of[-.85,.85])B.a(new THREE.CylinderGeometry(.33,.33,.24,14).rotateX(PI/2),tyre,Q(a,.33,d),R0);};
 for(const row of[30,42])for(let x=11.6;x<54;x+=3.2)if(rnd()<.7)car(x,row+(row<36?-1:1)*0,PI/2+(rnd()<.5?0:PI),Math.floor(R(0,8)));
 for(let x=-54;x<-36;x+=3.2)if(rnd()<.7)car(x,30,PI/2,Math.floor(R(0,8)));
 // other hospital blocks behind + across
 const facT=ctex(256,512,(x,w,h)=>{x.fillStyle='#e8eeee';x.fillRect(0,0,w,h);for(let r=0;r<8;r++){x.fillStyle='#bfe0d4';x.fillRect(0,r*64+54,w,10);for(let c=0;c<4;c++){const g=x.createLinearGradient(0,r*64,0,r*64+44);g.addColorStop(0,'#a8c4d4');g.addColorStop(1,'#5a7a8e');x.fillStyle=g;x.fillRect(c*64+8,r*64+10,48,40);x.fillStyle='#e8eeee';x.fillRect(c*64+31,r*64+10,2,40);}}},[1,1]);
 const tb=(x,z,w,d,h)=>{const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,dm=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*dm[f][0]/12,uv.getY(i)*dm[f][1]/28);}B.a(g,LM(0xffffff,{map:facT}),[x,h/2,z]);B.box(w+.4,.6,d+.4,LM(0x8fd8c0),[x,h+.3,z]);};
 tb(0,-40,56,16,26);tb(-46,-24,18,30,18);tb(48,-30,20,26,34);tb(70,20,24,20,22);tb(-70,28,26,18,16);
 B.box(14,.3,14,LM(0x9aa4aa),[48,34.4,-30]);B.cyl(5,5,.05,LM(0x5a646a),[48,34.6,-30],null,32);B.tor(4.2,.12,LM(0xf2c230),[48,34.65,-30],[PI/2,0,0]);
 // roof plant, skylights over the ward
 const skyM=new THREE.MeshStandardMaterial({color:0xa8d0e8,roughness:.1,metalness:.2,envMap:ENV});B.box(60.4,.1,26.4,LM(0x9a9ea2,{map:rep(TX.ballast,20,9)}),[0,H+.26,RZ]);for(let x=-24;x<=24;x+=8)B.box(3,.5,1.6,skyM,[x,H+.5,-6]);for(let i=0;i<8;i++)B.box(R(1.4,2.4),R(.8,1.4),R(1.2,2),LM(0xc8ccd0),[R(-26,26),H+.8,R(4,10)]);
 {const ac=LM(0xd4d8dc),fan=LM(0x30363c),duct=GL(0xc0c6cc,.35,.7),pv=LM(0x8fd8c0);
  for(const[x,z]of[[9,-1.5],[15,-1.5],[9,-9.5],[15,-9.5]]){B.box(3,1.1,2.2,ac,[x,H+.86,z]);for(const a of[-.75,.75]){B.cyl(.62,.62,.04,fan,[x+a,H+1.43,z],null,20);B.box(.08,.03,1.1,ac,[x+a,H+1.46,z],[0,a*2,0]);}B.box(3.1,.12,2.3,pv,[x,H+.36,z]);}
  B.box(.8,.8,9,duct,[12,H+.7,-5.5]);B.box(7,.6,.6,duct,[12,H+.65,-5.5]);for(const z of[-10.5,-.5])B.cyl(.35,.35,1.4,duct,[12,H+1.1,z]);
  for(let i=0;i<5;i++)B.box(.25,.05,26,LM(0xe8c84a),[-28+i*.0+i*14,H+.33,RZ],null);
  B.box(60.8,.7,.25,pv,[0,H+.5,12.25]);B.box(60.8,.7,.25,pv,[0,H+.5,-14.25]);B.box(.25,.7,26.4,pv,[30.25,H+.5,RZ]);B.box(.25,.7,26.4,pv,[-30.25,H+.5,RZ]);}
 // courtyard garden behind the ward + trees everywhere
 const lt=[];for(let i=0;i<16;i++)lt.push([-4+i*2.4,0,-24+R(-1,1),R(.8,1.1),R(0,6),[0x5a8a4a,0x6a9a52,0x4a7a42][i%3]]);
 for(let i=0;i<180;i++){const x=R(-260,260),z=R(-200,200);if(Math.abs(x)<85&&z>-50&&z<60)continue;lt.push([x,0,z,R(1,1.6),R(0,6),[0x5a8a4a,0x6a9a52,0x4a7a42,0x7a9a5a][Math.floor(R(0,4))]]);}
 for(let x=-80;x<=80;x+=9)lt.push([x+R(-1,1),0,R(56,58),R(1,1.4),R(0,6),0x5a8a4a]);trees(P,lt);
 grass(P,4000,[-34,34,-34,-16],()=>0,()=>[0x7a9a62,0x6a8e58][Math.floor(R(0,2))],{skip:(x,z)=>z>-16.5});
 for(let i=0;i<4;i++)B.box(2.4,.4,.6,wood,[-2+i*9,.2,-27]);
 const road=new THREE.Mesh(new THREE.PlaneGeometry(800,10).rotateX(-PI/2),LM(0x4a4e52,{map:rep(TX.ballast,200,3)}));road.position.set(0,.02,62);P.add(road);
 B.done(P,INK1,[glass,floorM,lightM,skyM,scrM,curtM,curt2]);
 const brd=birds(P,6,[0,0,20],60,24,0x3a3a3a,1.2);
 S.tick=t=>{ecgT.offset.x=-t*.25;beacons[0].material.opacity=fr(t*1.6)<.5?.9:.1;beacons[1].material.opacity=fr(t*1.6)<.5?.1:.9;brd(t);};
 S.spots={bedside:[4.8,0,-11.6],bed:[4,.8,-13],nurses:[12,0,-2.6],corridor:[10,0,6],reception:[-22,0,-3.4],waiting:[-24,0,1.5],lobbyDoor:[-18,0,10.5],ambulanceBay:[-14,0,17],ambulanceRear:[-18,0,15.4]};
 S.cams={
  wardWide:[[29.2,2.3,-.5],[27.6,2.1,-1.5],[8,1,-8],[6,1,-9],46,10],
  bedside:[[6.4,1.15,-9.6],[5.9,1.2,-10.1],[3.6,1.25,-13.8],[3.2,1.2,-13.8],40,16],
  monitorPush:[[10.3,1.55,-11.5],[10.3,1.58,-12.8],[10.35,1.6,-13.63],[10.35,1.6,-13.63],40,18],
  corridor:[[-4,1.6,6],[3,1.6,6],[30,1.5,6],[30,1.5,6],44,12],
  reception:[[-12.5,1.25,7.5],[-14,1.35,8],[-22,1.3,-8],[-23,1.3,-8],44,12],
  lookOut:[[-9.5,1.6,3],[-9.5,1.6,7.5],[-17,1.4,19],[-18,1.7,19],44,12],
  ambulanceBay:[[-8,1.3,30],[-11.5,1.5,28.5],[-17,1.7,18],[-18,1.9,17],42,12],
  highWide:[[22,19,50],[12,16,44],[-14,1,12],[-15,1,10],46,8]};
 S.orbit={c:[12,1.4,-5],r:6,h:1.9};
});
