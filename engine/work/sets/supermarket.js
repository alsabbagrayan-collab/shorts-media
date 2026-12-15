// ===== SUPERMARKET: bright fluorescent midday interior. Colourful aisles, fridges, produce, checkouts, glossy white floor, sunny car park through the glass front.
defSet('supermarket',{title:'Supermarket',desc:'Bright midday supermarket: long colourful aisles, glass-door fridges, fruit and veg stands, checkout lanes, trolleys, mirror-white floor, sunny car park through the glass front.',
 pal:['#f7f8fa clean white','#3aa84a produce green','#e0262e cart red','#dff0ff fluorescent blue-white','#ffd23a sunny yellow'],
 mood:{sun:0xfff2d8,si:2.3,sd:[.35,.52,.78],h:1.45,hc:0xf0f6ff,hg:0xc8ccd4,fog:0xe8f2fa,fn:70,ff:420,tint:[.99,1,1.03],css:'saturate(1.25) contrast(1.06) brightness(1.04)',warm:'rgba(220,235,255,.05)',leak:.35,rays:0},
 sky:{top:0x2a84e8,mid:0x90ccf5,hor:0xeef7fb,sun:[.35,.52,.78],sunC:0xfff4d8,glow:.7,cl:{cover:.36,cover2:.28,speed:1.2,scale:1.1,shade:0xb8c8dc},
  ranges:[{c:0x9ab4c8,h:45,r:640,rough:.8},{c:0x86a07a,h:28,r:560,rough:1.1}]},
 weather:null},(S,P)=>{
 const B=new Bld(),H=7,X0=-30,X1=30,Z0=-40,Z1=10;
 const white=LM(0xf6f7f9),steel=GL(0xc8ccd4,.25,.8),dark=LM(0x30333a),red=GL(0xe0262e,.3,.1),grn=GL(0x3aa84a,.35),yel=GL(0xffd23a,.35),wood=LM(0xc89860,{map:TX.wood});
 // ---------- glossy floor: tiles, ceiling-light + shelf reflections, sun patches through the glass front ----------
 const fu=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{sd:{value:new THREE.Vector3(.35,.52,.78).normalize()}}]);
 const floorM=new THREE.ShaderMaterial({fog:true,uniforms:fu,
  vertexShader:'#include <fog_pars_vertex>\nvarying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:`#include <fog_pars_fragment>
uniform vec3 sd;varying vec3 wp;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float gd(vec2 p){if(abs(p.x)>24.7||p.y<-34.||p.y>-12.)return 9.;return abs(fract(p.x/6.+.5)-.5)*6.;}
void main(){vec2 q=wp.xz;vec2 ti=floor(q/.6),tf=fract(q/.6);float gr=step(.025,tf.x)*step(.025,tf.y);
 vec3 base=mix(vec3(.82,.825,.83),vec3(.7,.72,.75),mod(ti.x+ti.y,2.))*(.965+.05*h2(ti))*mix(.78,1.,gr);if(abs(q.y+9.)<.3&&abs(q.x)<27.)base=vec3(.25,.62,.35);if(abs(q.x-6.5)<.3&&q.y>-9.&&q.y<9.)base=vec3(.25,.62,.35);
 float g=gd(q);base*=mix(.72,1.,smoothstep(.62,1.1,g));
 vec3 n=normalize(vec3((n2(q*.7)-.5)*.012,1.,(n2(q*.7+5.)-.5)*.012));vec3 v=normalize(cameraPosition-wp),r=reflect(-v,n);vec3 refl=vec3(.84,.87,.92);
 if(r.y>.002){float t1=1.05/r.y;vec3 hp=wp+r*t1;float gg=gd(hp.xz);
  if(gg<.62){float hh=h2(vec2(floor(hp.z*3.5),floor(hp.x/6.+.5)+floor(hp.y)));refl=(.55+.45*cos(6.283*(hh+vec3(0.,.33,.67))))*.75;}
  else{float tc=(${H}.-wp.y)/r.y;vec3 cp=wp+r*tc;if(cp.z>10.)refl=vec3(.62,.8,1.)*1.1;else if(abs(cp.x)<30.&&cp.z>-40.){vec2 pc=vec2(fract(cp.x/4.),fract(cp.z/3.));float pan=smoothstep(.2,.17,abs(pc.x-.5))*smoothstep(.13,.1,abs(pc.y-.5));refl=mix(vec3(.86,.88,.92),vec3(2.4,2.5,2.6),pan);}}}
 float fres=.14+.86*pow(1.-max(dot(n,v),0.),4.);
 float tz=(10.-wp.z)/sd.z;vec3 hit=wp+sd*tz;float ax=abs(hit.x);float sun=0.;
 if(tz>0.){if(hit.y>.6&&hit.y<5.4&&ax>6.&&ax<28.)sun=step(.05,fract(hit.x/2.75))*step(.06,abs(hit.y-3.));if(ax<3.&&hit.y<3.2)sun=step(.03,abs(hit.x));}
 vec3 col=base*(.9+sun*vec3(.5,.42,.28))*(1.-fres*.45)+refl*fres*.62;gl_FragColor=vec4(col,1.);
#include <fog_fragment>
}`});
 {const g=new THREE.PlaneGeometry(X1-X0,Z1-Z0).rotateX(-PI/2);const m=new THREE.Mesh(g,floorM);m.position.set(0,.006,(Z0+Z1)/2);P.add(m);}
 // ---------- the store shell (room with a glass front) ----------
 const ceilT=ctex(256,256,(x,w,h)=>{x.fillStyle='#eef0f2';x.fillRect(0,0,w,h);x.strokeStyle='#c8ccd2';x.lineWidth=4;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,h);x.stroke();x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke();}speck(x,w,h,300,['#d8dade'],1,2,.3,.6);},[1,1]);
 const shell=room(P,{w:60,d:50,h:H,x:0,z:-15,t:.4,floor:LM(0xe8eaec),wall:white,ceil:LM(0xffffff,{map:rep(ceilT,30,25)}),frame:LM(0x3a3e46),
  win:[['s',-17,3,22,4.8],['s',17,3,22,4.8],['e',-4,4.4,18,2.4]],door:['s',0,6,3.2]});shell.done(P,INK1,[]);
 const glass=new THREE.MeshStandardMaterial({color:0xcfe8ff,roughness:.04,metalness:.1,transparent:true,opacity:.16,envMap:ENV,envMapIntensity:1,depthWrite:false});
 for(const x of[-17,17]){B.box(22,4.8,.04,glass,[x,3,Z1+.2]);for(let i=0;i<=8;i++)B.box(.08,4.8,.12,LM(0x3a3e46),[x-11+i*2.75,3,Z1+.2]);}
 for(const a of[-1,1])B.box(2.9,3.1,.05,glass,[a*1.6,1.55,Z1+.05]);B.box(6.2,.4,.6,LM(0x3a3e46),[0,3.35,Z1+.2]);
 // exterior: fascia band, canopy, parapet, rooftop units
 B.box(61,1.3,.3,red,[0,6.4,Z1+.55]);B.box(61,.25,.32,grn,[0,5.65,Z1+.56]);B.box(10,.25,3,LM(0x3a3e46),[0,3.55,Z1+1.8]);for(const a of[-4.8,4.8])B.cyl(.1,.1,3.5,steel,[a,1.75,Z1+3.1]);
 for(let i=0;i<6;i++)B.sph(.55,[red,yel,grn][i%3],[-22+i*9,6.4,Z1+.75],[1,1,.25]);
 for(const s of[-1,1]){B.box(61,.8,.3,white,[0,H+.6,s>0?Z1+.3:Z0-.3]);B.box(.3,.8,51,white,[s*30.3,H+.6,-15]);}
 for(let i=0;i<10;i++)B.box(R(2,3.5),R(1,1.6),R(1.5,2.5),LM(0xb8bcc4,{map:TX.stone}),[R(-25,25),H+.9,R(-35,-5)]);for(let i=0;i<8;i++)B.box(2.2,.3,1.2,LM(0x9ac8e8),[-21+i*6,H+.35,-20]);
 // ceiling light panels + air ducts
 B.box(60.8,.1,50.8,LM(0x8a8c90,{map:rep(TX.ballast,20,16)}),[0,H+.26,-15]);const lightM=new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.65,1.75)});for(let x=-28;x<=28;x+=4)for(let z=-38.5;z<=8.5;z+=3)B.box(1.2,.05,.56,lightM,[x,H-.02,z]);
 for(const x of[-15,15]){B.cyl(.45,.45,49,steel,[x,H-.8,-15],[PI/2,0,0],16);for(let z=-36;z<8;z+=6)B.cyl(.47,.47,.06,steel,[x,H-.8,z],[PI/2,0,0],16);}
 // wall bands + colour-block section boards (no words)
 B.box(59.6,.6,.05,grn,[0,4.4,Z0+.03]);B.box(.05,.6,49.6,red,[X0+.03,4.4,-15]);B.box(.05,.6,49.6,yel,[X1-.03,4.4,-15]);
 const icon=(bg,fg,k)=>ctex(128,128,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.strokeStyle=fg;x.lineWidth=10;
  if(k===0){x.beginPath();x.arc(64,70,34,0,7);x.fill();x.fillRect(60,20,8,22);x.beginPath();x.ellipse(82,28,16,8,-.5,0,7);x.fill();}
  if(k===1){x.beginPath();x.ellipse(58,64,40,22,0,0,7);x.fill();x.beginPath();x.moveTo(92,64);x.lineTo(118,40);x.lineTo(118,88);x.fill();}
  if(k===2){x.fillRect(50,40,28,72);x.fillRect(56,16,16,26);}
  if(k===3){x.beginPath();x.moveTo(20,100);x.lineTo(64,20);x.lineTo(108,100);x.closePath();x.fill();}
  if(k===4){x.beginPath();x.arc(64,64,40,0,7);x.stroke();x.beginPath();x.arc(64,64,16,0,7);x.fill();}
  if(k===5){for(let i=0;i<3;i++){x.beginPath();x.arc(36+i*28,64+(i%2)*14,18,0,7);x.fill();}}});
 const ICN=[['#3aa84a','#ffffff'],['#2a7ad8','#ffffff'],['#e0262e','#ffffff'],['#ffd23a','#e0262e'],['#8a3ad8','#ffffff'],['#f08a2a','#ffffff'],['#1aa8b8','#ffffff'],['#e04a9a','#ffffff'],['#3aa84a','#ffd23a']].map((c,i)=>LM(0xffffff,{map:icon(c[0],c[1],i%6)}));
 for(let i=0;i<9;i++){const x=-24+i*6;for(const s of[-1,1])B.cyl(.012,.012,1.3,steel,[x+s*.9,H-.65,-11]);B.box(2.2,.9,.08,ICN[i],[x,5.25,-11]);}
 for(let i=0;i<6;i++)B.box(5,1.8,.06,ICN[(i+3)%9],[-25+i*10,5.4,Z0+.06]);
 // ---------- aisles: gondolas full of products (instanced) ----------
 const gonM=LM(0xe8eaee),kick=[grn,red,LM(0x2a7ad8),yel];const ZA=-34,ZB=-12,LA=ZB-ZA;const items=[[],[],[],[]];
 const PALS=[[0xe0262e,0xffd23a,0xffffff],[0x2a7ad8,0xffffff,0x9ad8ff],[0x3aa84a,0xf4f0e0,0x2a6a3a],[0xf08a2a,0x5a2a1a,0xffd23a],[0x8a3ad8,0xff7ab8,0xffffff],[0x1aa8b8,0xf4f4f4,0x0a5a6a],[0xd8283a,0x1a1a1a,0xf4f4f4],[0xffd23a,0x3a7a2a,0xe85a1a],[0xff7ab8,0xffffff,0xd8283a],[0x2a2a8a,0xe8c84a,0xffffff]];
 const fill=(x,s,z0,z1,y0,lv,dep)=>{for(let l=0;l<lv;l++){const y=y0+l*.4;for(let z=z0;z<z1-.6;){const seg=Math.min(R(.8,1.8),z1-z),k=Math.floor(R(0,4)),pal=PALS[Math.floor(R(0,10))],w=[.2,.1,.11,.13][k];for(let zz=z+w/2;zz<z+seg-w/2;zz+=w*1.05){const c=pal[Math.floor(zz/w)%2===0?0:rnd()<.7?0:1+Math.floor(R(0,2))];
     for(let d=0;d<dep;d++)items[k].push([x+s*(.12+d*.13),y,zz,1,0,c]);}z+=seg+.02;}}};
 for(let i=0;i<9;i++){const x=-24+i*6;B.box(.08,2.2,LA,gonM,[x,1.1,ZA+LA/2]);B.box(1.2,.16,LA,kick[i%4],[x,.08,ZA+LA/2]);B.box(1.25,.3,LA+.1,ICN[i],[x,2.35,ZA+LA/2]);
  for(const s of[-1,1]){for(let l=0;l<5;l++){B.box(.5,.035,LA,gonM,[x+s*.3,.2+l*.4,ZA+LA/2]);B.box(.02,.05,LA,l%2?yel:white,[x+s*.56,.2+l*.4,ZA+LA/2]);}fill(x,s,ZA+.1,ZB-.1,.22,5,3);}
  for(const z of[ZA-.6,ZB+.6]){B.box(1.2,1.5,1,gonM,[x,.75,z]);B.box(1.22,.3,1.02,kick[(i+1)%4],[x,1.4,z]);}}
 // end caps stacked high with promo boxes
 for(let i=0;i<9;i++)for(const z of[ZB+.6,ZA-.6])for(let a=0;a<3;a++)for(let b=0;b<3;b++)items[0].push([-24+i*6+(a-1)*.3,1.6+b*.33,z+(b%2?.15:-.15),1.4,0,PALS[(i*2+(z>-20?1:0))%10][a===1?1:0]]);
 // fridges along the back wall (glass doors, lit inside)
 const shelfM=LM(0xdde4ea),fIn=new THREE.MeshBasicMaterial({color:new THREE.Color(1.15,1.2,1.3)}),fFrame=LM(0x4a4e58);
 for(let i=0;i<46;i++){const x=-27.5+i*1.2;B.box(1.2,2.4,.05,fIn,[x,1.35,Z0+.25]);B.box(.06,2.45,.45,fFrame,[x-.6,1.3,Z0+.8]);B.box(1.16,2.36,.03,glass,[x,1.32,Z0+1]);B.box(.04,.6,.04,steel,[x+.48,1.4,Z0+1.05]);for(let l=0;l<4;l++){B.box(1.1,.03,.7,shelfM,[x,.4+l*.55,Z0+.6]);}}
 B.box(56,.18,.9,fFrame,[0,2.62,Z0+.6]);B.box(56,.4,.9,LM(0x2a7ad8),[0,2.92,Z0+.6]);B.box(56,.12,.92,new THREE.MeshBasicMaterial({color:new THREE.Color(1.3,1.5,1.7)}),[0,2.66,Z0+.6]);B.box(56,.3,.95,fFrame,[0,.15,Z0+.6]);
 for(let i=0;i<46;i++)for(let l=0;l<4;l++){const pal=PALS[(i+l*3)%10];for(let k=0;k<7;k++)items[2].push([-28+i*1.2+k*.16,.42+l*.55,Z0+.5,1,0,pal[k%3===2?1:0]]);}
 // open chillers along the left wall + bakery racks on the right
 B.box(1.4,1,32,LM(0xf4f4f6),[X0+1.1,.5,-21]);B.box(.2,2.4,32,LM(0x2a7ad8),[X0+.5,1.6,-21]);B.box(1.1,.06,31.6,fIn,[X0+1.1,1.02,-21]);for(let l=0;l<2;l++)B.box(.7,.04,32,LM(0xdde4ea),[X0+.8,1.4+l*.45,-21]);
 for(let z=-36.5;z<-5.5;z+=.13)for(let l=0;l<3;l++)items[l===0?3:1].push([X0+(l?.75:1.1+R(-.3,.3)),l?1.42+(l-1)*.45:1.02,z,1,0,PALS[Math.floor((z+40)/1.6)%10][l%2]]);
 const bread=LM(0xd8964a,{map:TX.stone}),bread2=LM(0xb8702e);for(let r=0;r<6;r++){const z=-34+r*4.2;B.box(1.2,2.1,3.6,LM(0xa87040,{map:TX.wood}),[X1-.9,1.05,z]);for(let l=0;l<4;l++)for(let k=0;k<9;k++){B.sph(.13,k%2?bread:bread2,[X1-1.05,.45+l*.48,z-1.5+k*.38],[1.5,.7,1]);}}
 // ---------- produce section ----------
 const fruit=[[],[],[],[]];const FR=[0xd8283a,0xf08a1a,0xffd23a,0x7ac83a,0x5a2a7a,0xe8401a,0x3a8a2a,0xc8a03a];
 const stand=(x,z,ry)=>{B.box(2.6,.8,1.6,wood,[x,.4,z],[0,ry,0]);for(let a=0;a<2;a++)for(let b=0;b<2;b++){const cx=x+(a-.5)*1.25,cz=z+(b-.5)*.78,ty=Math.floor(R(0,8)),c=FR[ty];B.box(1.2,.18,.74,LM(0x9a6a3a,{map:TX.wood}),[cx,.88+b*.15,cz]);
   for(let i=0;i<8;i++)for(let j=0;j<5;j++)for(let k=0;k<2;k++){if(k&&(i%3===0))continue;fruit[ty===2?2:ty===3||ty===6?3:ty===7?1:0].push([cx-.5+i*.14+(k?.07:0),.96+b*.15+k*.08,cz-.28+j*.14+(k?.07:0),ty===2?1:R(.9,1.1),R(0,6),ty===2?0xffd23a:c,1,R(-.3,.3),R(-.3,.3)]);}}};
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)stand(10+i*5,-5+j*4.5,0);
 for(let i=0;i<5;i++){const x=10+i*4,z=7;B.box(1.8,.5,1.2,LM(0x9a6a3a,{map:TX.wood}),[x,.25,z]);for(let k=0;k<6;k++)B.sph(.18,i%2?GL(0x2a7a2a,.4):GL(0xf08a1a,.5),[x-.55+(k%3)*.55,.62,z-.3+Math.floor(k/3)*.55],[1,i%2?.85:.9,1]);}
 B.box(.4,2.3,18,LM(0x2a6a3a),[X1-.4,1.6,-0]);for(let l=0;l<3;l++)B.box(.9,.05,18,LM(0xdde4ea),[X1-.9,.8+l*.6,0],[0,0,-.25]);for(let z=-8.8;z<9;z+=.25)for(let l=0;l<3;l++)fruit[3].push([X1-.95,.88+l*.6,z,R(1.1,1.4),R(0,6),[0x3a8a2a,0x7ac83a,0xd8283a,0xf08a1a][(l+Math.floor(z))&3],.7]);
 const mist=[];for(let z=-8;z<9;z+=3)mist.push(smoke(P,[X1-1.1,2.4,z],{n:6,c:0xffffff,rise:-.1,spread:.3,size:.8,drift:[-.12,0],op:.18,speed:.6}));
 // ---------- checkouts ----------
 const beltT=ctex(64,256,(x,w,h)=>{x.fillStyle='#1c1e22';x.fillRect(0,0,w,h);x.fillStyle='#2c2e34';for(let i=0;i<16;i++)x.fillRect(0,i*16,w,3);},[1,1]);const beltM=LM(0xffffff,{map:beltT}),scr=new THREE.MeshBasicMaterial({color:0x5ab8ff});
 const lanes=[];for(let i=0;i<4;i++){const x=-25+i*5.5;B.box(.9,.9,5.5,steel,[x,.45,3.5]);B.a(new THREE.BoxGeometry(.6,.05,3.6),beltM,[x,.93,2.6]);B.box(.08,.12,3.6,steel,[x-.34,.98,2.6]);B.box(.08,.12,3.6,steel,[x+.34,.98,2.6]);
  B.box(.5,.35,.4,dark,[x+.1,1.1,5]);B.box(.35,.25,.04,scr,[x+.1,1.35,4.8],[-.4,0,0]);B.box(.6,.05,.7,steel,[x,.95,6.6]);B.box(.9,1.4,.6,LM(0x3a3e46),[x+1,.7,2.3]);
  B.cyl(.04,.04,2.3,steel,[x-.4,2.05,6.1]);const lm=new THREE.MeshBasicMaterial({color:[0x3aff7a,0xff4040,0x3aff7a,0x3aff7a][i]});B.box(.4,.4,.4,lm,[x-.4,3.35,6.1]);glow(P,[x-.4,3.35,6.1],[0x3aff7a,0xff4040,0x3aff7a,0x3aff7a][i],1.4,.5);
  for(let l=0;l<4;l++)for(let k=0;k<5;k++)items[l%2?1:3].push([x+1.1+k*.1-.2,.3+l*.3,1.8+(k%2)*.1,1,0,PALS[(i+l+k)%10][0]]);lanes.push(x);}
 // ---------- trolleys ----------
 const wire=new THREE.MeshStandardMaterial({color:0xd8dce4,metalness:.8,roughness:.3,envMap:ENV,wireframe:true}),blk=LM(0x1a1a1a);
 const trolley=(x,z,ry,sc=1)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c],R0=[0,ry,0];B.a(new THREE.BoxGeometry(.55,.45,.85,4,4,7),wire,Q(0,.78,0),R0);
  for(const a of[-.27,.27]){B.box(.03,.03,.9,steel,Q(a,1.0,0),R0);B.box(.03,.03,.9,steel,Q(a,.56,0),R0);B.box(.03,.5,.03,steel,Q(a,.3,.42),R0);B.box(.03,.5,.03,steel,Q(a,.3,-.4),R0);B.box(.03,.03,.85,steel,Q(a*.8,.12,0),R0);}
  B.box(.6,.06,.06,red,Q(0,1.12,-.5),R0);B.box(.6,.3,.05,red,Q(0,.86,.44),R0);for(const a of[-.22,.22])for(const d of[-.38,.38])B.box(.04,.12,.12,blk,Q(a,.06,d),R0);};
 trolley(4,5,.4);trolley(-2,-6,1.4);trolley(-15,-20,0);trolley(12,-9,.9);trolley(-9,5,-.3);for(let i=0;i<6;i++)trolley(5.2+i*.22,9,PI/2);
 // basket stack + flower bucket by the door
 for(let i=0;i<6;i++)B.box(.45,.25,.32,red,[-3.6,.13+i*.12,8.8],[0,i*.05,0]);for(let i=0;i<5;i++){B.cyl(.18,.14,.35,LM(0x3a6a8a),[6+i*.45,.18,1.2]);for(let k=0;k<6;k++)B.sph(.07,[red,yel,LM(0xff7ab8),LM(0xffffff)][(i+k)%4],[6+i*.45+R(-.1,.1),.5+R(0,.15),1.2+R(-.1,.1)]);}
 // centre promo displays: can pyramid, pallet stacks, promo tables, hanging banners
 B.cyl(1.25,1.3,.15,red,[2,.08,-3],null,24);for(let l=0;l<9;l++){const n=9-l;for(let a=0;a<n;a++)for(let b=0;b<n;b++)items[1].push([2+(a-(n-1)/2)*.19,.16+l*.265,-3+(b-(n-1)/2)*.19,2,0,[0xe0262e,0xffd23a,0xffffff][(l+a+b)%3===0?1:(l%2?0:2)]]);}
 for(const[x,z,k]of[[-3,-7.5,0],[7,-8,1],[-4,0,2]]){B.box(1.2,.14,1,wood,[x,.07,z]);for(let l=0;l<4;l++)for(let a=0;a<3;a++)for(let b=0;b<2;b++)B.box(.38,.3,.46,[red,yel,grn,LM(0x2a7ad8)][(k+l+a)%4],[x-.4+a*.4,.3+l*.31,z-.24+b*.48]);}
 for(const[x,z]of[[6.5,1],[-1,-10]]){B.box(1.8,.8,1,wood,[x,.4,z]);for(let i=0;i<18;i++)B.sph(.08,[red,yel,grn][i%3],[x-.7+(i%6)*.28,.88,z-.3+Math.floor(i/6)*.3]);}
 for(let i=0;i<3;i++){const x=-6+i*7;B.box(3,1.4,.05,ICN[(i*2+1)%9],[x,4.9,-5]);for(const a of[-1.3,1.3])B.cyl(.01,.01,1.5,steel,[x+a,6.3,-5]);}
 const skyM=new THREE.MeshStandardMaterial({color:0x9ac8e8,roughness:.1,metalness:.2,envMap:ENV}),rtM=LM(0xc8ccd4,{map:TX.stone});for(let x=-24;x<=24;x+=6)for(let z=-34;z<=2;z+=9)B.box(2.4,.4,1.4,skyM,[x+3,H+.45,z]);
 {const acM=LM(0xd4d8dc),fanM=LM(0x30363c),dM=GL(0xc0c6cc,.35,.7);for(const[x,z]of[[-1.5,-6.5],[5.5,-6.5],[-1.5,.5],[5.5,.5]]){B.box(2.8,1,2,acM,[x,H+.75,z]);for(const q of[-.7,.7])B.cyl(.55,.55,.04,fanM,[x+q,H+1.27,z],null,18);}B.box(.7,.7,9,dM,[2,H+.6,-3]);B.box(9,.7,.7,dM,[2,H+.6,-3]);B.cyl(.4,.4,1.6,dM,[2,H+1.1,-3]);}
 for(let i=0;i<14;i++){const x=R(-26,26),z=R(-36,6);B.box(1.2,.8,1.2,rtM,[x,H+.7,z]);B.cyl(.25,.25,.6,steel,[x+R(-2,2),H+.6,z+R(-2,2)],null,10);}
 // instanced goods
 const GEO=[new THREE.BoxGeometry(.08,.3,.2).translate(0,.15,0),new THREE.CylinderGeometry(.045,.045,.13,10).translate(0,.065,0),
  mergeGeometries([new THREE.CylinderGeometry(.05,.05,.22,10).translate(0,.11,0),new THREE.CylinderGeometry(.02,.045,.08,10).translate(0,.26,0)]),new THREE.CylinderGeometry(.06,.06,.15,12).translate(0,.075,0)];
 const GM=[GL(0xffffff,.45,.05),GL(0xffffff,.3,.4),GL(0xffffff,.15,.05),GL(0xffffff,.4,.05)];items.forEach((L,k)=>{if(L.length)scat(P,GEO[k],GM[k],L.length,i=>L[i]);});
 const FG=[new THREE.SphereGeometry(.068,10,8),new THREE.SphereGeometry(.07,8,6),new THREE.TorusGeometry(.11,.026,6,10,PI*.75),new THREE.SphereGeometry(.075,7,5)];
 fruit.forEach((L,k)=>{if(L.length)scat(P,FG[k],GL(0xffffff,k===3?.6:.3,.05),L.length,i=>L[i],0);});
 // ---------- outside: sunny car park, trees, road, houses, hills ----------
 terra(P,{w:900,d:900,cx:0,cz:0,sx:160,sz:160,h:(x,z)=>{const r=Math.max(Math.abs(x)-90,0)+Math.max(z-110,0)+Math.max(-z-90,0);return Math.min(r*.15,25)+nz(x,z)*1.2*cl(r/30)-.05;},col:(x,z)=>nz(x*2,z*2)>.5?0x8ab85a:0x7aa84a,tex:TX.grass,rep:150});
 const lotT=ctex(512,512,(x,w,h)=>{x.fillStyle='#55585e';x.fillRect(0,0,w,h);speck(x,w,h,2500,['#65686e','#45484e','#5d6066'],1,4,.2,.6);x.fillStyle='#f4f4ee';for(let i=0;i<8;i++){x.fillRect(i*64,0,4,150);x.fillRect(i*64,362,4,150);}},[1,1]);
 const lot=new THREE.Mesh(new THREE.PlaneGeometry(160,64).rotateX(-PI/2),LM(0xffffff,{map:rep(lotT,7.7,2)}));lot.position.set(0,.02,44);lot.receiveShadow=true;P.add(lot);
 B.box(160,.15,4,LM(0xffffff,{map:rep(TXS.pave,80,2)}),[0,.075,12]);for(const s of[-1,1]){B.box(4,.12,54,LM(0xffffff,{map:rep(TXS.pave,2,27)}),[s*32.4,.06,-15]);}B.box(68.8,.12,4,LM(0xffffff,{map:rep(TXS.pave,34,2)}),[0,.06,-42.4]);
 const road=new THREE.Mesh(new THREE.PlaneGeometry(800,10).rotateX(-PI/2),LM(0x4a4c52,{map:rep(TX.ballast,200,3)}));road.position.set(0,.03,82);P.add(road);for(let x=-390;x<400;x+=8)B.box(4,.01,.18,LM(0xf4f4ee),[x,.04,82]);
 const CC=[0xe0262e,0x2a7ad8,0xf4f4f4,0x2a2a2e,0xffd23a,0x3aa84a,0x9aa0aa,0xf08a2a].map(c=>GL(c,.2,.3)),cgl=GL(0x1a2a3a,.05,.5),tyre=LM(0x1a1a1a),hub=GL(0xd0d4dc,.3,.8);
 const car=(x,z,ry,ci)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c],R0=[0,ry,0],m=CC[ci%8];B.box(4.2,.62,1.8,m,Q(0,.62,0),R0);B.box(2.3,.6,1.6,m,Q(-.2,1.2,0),R0);B.box(2.34,.46,1.64,cgl,Q(-.2,1.2,0),R0);
  for(const a of[-1.35,1.35])for(const d of[-.85,.85]){B.a(new THREE.CylinderGeometry(.33,.33,.24,14).rotateX(PI/2),tyre,Q(a,.33,d),R0);B.a(new THREE.CylinderGeometry(.18,.18,.26,10).rotateX(PI/2),hub,Q(a,.33,d),R0);}
  for(const d of[-.6,.6]){B.box(.06,.15,.38,LM(0xfff8e0),Q(2.11,.74,d),R0);B.box(.06,.14,.36,LM(0xc81a1a),Q(-2.11,.76,d),R0);}};
 for(const row of[22,38,56,72])for(let i=0;i<20;i++){const x=-76+i*8+.5;if(rnd()<.35)continue;car(x,row+(rnd()<.5?-2.6:2.6),PI/2+(rnd()<.5?0:PI),Math.floor(R(0,8)));}
 const isl=LM(0x6a9a4a,{map:rep(TX.grass,60,1)});for(const row of[30,46,64]){B.box(150,.2,2,isl,[0,.1,row]);for(const d of[-1.05,1.05])B.box(150,.24,.12,LM(0xd8d8d0),[0,.12,row+d]);}const lt=[];for(const row of[30,46,64])for(let x=-70;x<=70;x+=14){lt.push([x+3,0,row,R(.9,1.2),R(0,6),[0x4a8a3a,0x5a9a3a,0x3a7a2a][Math.floor(R(0,3))]]);}
 for(const row of[30,46,64])for(let x=-63;x<=63;x+=28){B.cyl(.1,.14,9,steel,[x,4.5,row]);for(const a of[-1,1]){B.box(1.4,.1,.12,steel,[x+a*.7,9,row]);B.box(.9,.2,.5,LM(0xe8ecf0),[x+a*1.4,8.95,row]);}}
 grass(P,3000,[-75,75,28,66],()=>.2,()=>0x7aa84a,{skip:(x,z)=>Math.min(Math.abs(z-30),Math.abs(z-46),Math.abs(z-64))>.9});
 for(let i=0;i<6;i++)trolley(20+i*.25,30.5,PI/2);B.box(2.4,.05,1.2,LM(0x9a9a92),[21,.0,30.5]);for(const d of[-.65,.65])B.box(2.6,.9,.05,steel,[21,.5,30.5+d]);
 for(let i=0;i<160;i++){const x=R(-260,260),z=rnd()<.5?R(90,200):R(-200,-45);if(Math.abs(x)<40&&z<0&&z>-60)continue;lt.push([x,0,z,R(1,1.6),R(0,6),[0x4a8a3a,0x5a9a3a,0x6aa84a,0x3a7a2a][Math.floor(R(0,4))]]);}
 for(let i=0;i<70;i++){const x=R(-240,240),z=rnd()<.5?R(-35,40):R(60,75);if(Math.abs(x)<82)continue;lt.push([x,0,z,R(1,1.5),R(0,6),[0x4a8a3a,0x5a9a3a][i%2]]);}
 trees(P,lt);
 const hw=[LM(0xf4ecd8),LM(0xd8e6f0),LM(0xf0d8c0),LM(0xe0ecd4)],hr=LM(0xffffff,{map:rep(TXS.roofT,.6,.6)});for(let i=0;i<34;i++){const x=-180+i*11+R(-2,2),z=R(94,104);gable(B,x,0,z,R(7,9),R(6,8),R(3.5,5.5),hw[i%4],hr,PI,{door:0,chim:rnd()<.4,rh:R(2,2.8)});}
 // pylon sign (colour blocks)
 B.box(.6,10,.6,LM(0x3a3e46),[-34,5,16]);B.box(4,3,.5,red,[-34,10,16]);B.box(3.4,1,.52,yel,[-34,10,16]);B.sph(.7,grn,[-34,10.2,16.3],[1,1,.3]);
 B.done(P,INK1,[glass,wire,floorM,lightM,fIn]);
 const brd=birds(P,8,[0,0,40],50,22,0x3a3a3a,1.2);
 S.tick=t=>{mist.forEach(f=>f(t));brd(t);};
 S.spots={entrance:[0,0,7.5],aisle:[-15,0,-22],produce:[17.5,0,-.7],checkout:[-24,0,5],fridges:[0,0,-37],bakery:[27,0,-20],carPark:[2,0,30],trolleys:[5.5,0,9]};
 S.cams={
  aisleLow:[[-15,.5,-9.5],[-15,.6,-14],[-15,1.1,-38],[-15,1.3,-38],40,14],
  produceGlide:[[8.2,1.3,9],[8.2,1.4,-1],[20,.9,-6],[22,.9,-12],44,14],
  fridgeWalk:[[-20,1.45,-35.6],[-8,1.45,-35.6],[-18.5,1.25,-39.6],[-6.5,1.25,-39.6],46,12],
  checkouts:[[-27.5,3.4,-3],[-27,3,-1],[-12,1.2,9],[-8,1.2,9],42,10],
  doorsIn:[[1,1.6,17],[.3,1.6,4],[0,1.6,-10],[0,1.5,-20],46,12],
  highStore:[[27.5,6.6,-38.5],[25,6.4,-36.5],[-6,0,-4],[-8,0,-2],46,8],
  carPark:[[16.5,1.2,41],[16.5,1.4,34],[0,2.5,8],[0,2.8,6],44,10]};
 S.orbit={c:[2,1.3,-3],r:8,h:1.4};
});
