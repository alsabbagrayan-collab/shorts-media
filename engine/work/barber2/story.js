await document.fonts.load('900 100px Bitter');await document.fonts.load('italic 700 50px Bitter');await document.fonts.load('700 50px Bitter');
// ===== THE TOWN WITH TWO BARBERS (Dec 18), rebuilt on the train video's engine: slip core + flat puppets + one bright outdoor world.
// Star props: the two barbershops facing each other across a dusty village road. Neat's = glossy mint and gold; Shaggy's = tired brown wood.
// ---------- effects (same sprites as the train video)
const puffT=ctex(256,256,(x,w,h)=>{const cs=[];for(let i=0;i<9;i++){const a=i/9*2*PI;cs.push([128+Math.cos(a)*52,128+Math.sin(a)*46,R(42,60)]);}cs.push([128,128,70]);for(const[d,c,q]of[[0,'#c9b08a',4],[0,'#dcc7a2',0],[-9,'#efe1c4',-3],[-18,'#fbf3e2',-12]]){x.fillStyle=c;for(const[a,b,r]of cs){x.beginPath();x.arc(a+d*.6,b+d,Math.max(2,r+q),0,7);x.fill();}}});
const starT=ctex(128,128,(x)=>{x.translate(64,64);const g=x.createRadialGradient(0,0,0,0,0,40);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,40,0,7);x.fill();x.fillStyle='#fff';for(let i=0;i<4;i++){x.rotate(PI/2);x.beginPath();x.moveTo(-7,0);x.lineTo(0,-62);x.lineTo(7,0);x.fill();}});
const tuftT=ctex(128,128,(x)=>{x.lineCap='round';for(const[c,w]of[['#1a1210',15],['#8a5a2a',8]]){x.strokeStyle=c;x.lineWidth=w;for(let i=0;i<5;i++){x.beginPath();x.moveTo(30+i*14,100);x.bezierCurveTo(20+i*16,60,70+i*8,50,50+i*12,18);x.stroke();}}});
const spr=(n,map,o={})=>Array.from({length:n},(_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false,...o}));s.visible=false;s.u=[rnd(),rnd(),rnd()];scene.add(s);return s;});
const DST=spr(26,puffT),STAR=spr(14,starT,{color:0xfff2a0,blending:THREE.AdditiveBlending}),TUFT=spr(110,tuftT,{depthWrite:false}),FTH=spr(10,puffT,{color:0xffffff});
const CONF=Array.from({length:110},(_,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.11,.17),new THREE.MeshBasicMaterial({color:[0xff3b3b,0xffd23a,0x3bb0ff,0x5fd35f,0xff7ad1,0xffffff][i%6],side:THREE.DoubleSide,fog:false}));m.visible=false;m.u=[rnd(),rnd(),rnd(),rnd()];scene.add(m);return m;});
function confetti(t,t0,c,o={}){const a=t-t0;if(a<0||a>3.2)return;CONF.forEach(m=>{const an=m.u[0]*2*PI,sp=1.6+m.u[1]*2.6,up=2.6+m.u[2]*2.6;m.visible=true;m.position.set(c.x+Math.cos(an)*sp*a*(o.w||1),Math.max(.05,c.y+up*a-4.9*a*a*.42),c.z+Math.sin(an)*sp*a*(o.w||1));m.rotation.set(a*(6+m.u[3]*8),a*5*m.u[0],a*7*m.u[1]);});}
function hairBurst(t,t0,c,n=36,sp=2.2){const a=t-t0;if(a<0||a>1.4)return;let j=0;for(const s of TUFT){if(s.visible)continue;if(j++>=n)break;const an=s.u[0]*2*PI,v=sp*(.5+s.u[1]);s.visible=true;s.position.set(c.x+Math.cos(an)*v*a,c.y+(s.u[2]-.3)*v*a-2.2*a*a,c.z+Math.sin(an)*v*a);s.material.rotation=an+a*6;const q=.15+.1*s.u[2];s.scale.set(q,q,1);s.material.opacity=1-a/1.4;}}
const RAYT=ctex(64,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,240,190,.9)');g.addColorStop(1,'rgba(255,240,190,0)');x.fillStyle=g;x.fillRect(0,0,w,h);});
const RAYS=Array.from({length:5},(_,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.5+i*.15,5),new THREE.MeshBasicMaterial({map:RAYT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.visible=false;scene.add(m);return m;});
const SPOT=new THREE.SpotLight(0xfff0d0,0,18,.32,.5,1);scene.add(SPOT);scene.add(SPOT.target);
const TW=(()=>{const g=G(scene),b=new Bld(),m=LM(0x9a7a4a);for(let i=0;i<9;i++)b.tor(.32+i%3*.04,.012,m,[0,0,0],[rnd()*PI,rnd()*PI,0]);b.done(g,null);g.visible=false;return g;})();
const moodMix=(a,b,u)=>{mood(a);const m1=MOOD[a],m2=MOOD[b],C=(h1,h2)=>new THREE.Color(h1).lerp(new THREE.Color(h2),u),un=skyM.uniforms;un.a.value.copy(C(m1.a,m2.a));un.b.value.copy(C(m1.b,m2.b));un.c.value.copy(C(m1.c,m2.c));un.sc.value.copy(C(m1.sc,m2.sc));un.sd.value.set(...m1.sd.map((v,i)=>lerp(v,m2.sd[i],u)));sun.color.copy(C(m1.sun,m2.sun));sun.intensity=lerp(m1.si,m2.si,u);hemi.intensity=lerp(m1.h,m2.h,u);hemi.color.copy(C(m1.hc,m2.hc));hemi.groundColor.copy(C(m1.hg,m2.hg));scene.fog.color.copy(C(m1.fog,m2.fog));PU.tint.value.setRGB(...m1.tint.map((v,i)=>lerp(v,m2.tint[i],u)));hillM.forEach((q,i)=>q.color.copy(C(m1.hill[i],m2.hill[i])));};
let EVU=-1,DIM=0;
function dust(t,x,y,z,o={}){DST.forEach((s,i)=>{const a=fr(t*(o.rate||1.4)+s.u[0]);s.visible=true;s.position.set(x+(s.u[1]-.5)*(o.w||2)+(o.vx||0)*a,y+a*(o.up||1.2),z+(s.u[2]-.5)*(o.d||2)-a*(o.vz||0));const q=(.3+a*1.4)*(o.s||1);s.scale.set(q,q,1);s.material.opacity=(1-a)*(o.op||.7)*cl(a*8);});}
function stars(t,c,r=.45,o={}){STAR.forEach((s,i)=>{if(i>=(o.n||10))return;const a=fr(t*(o.rate||.9)+s.u[0]),an=s.u[1]*2*PI+t*.6;s.visible=true;s.position.set(c.x+Math.cos(an)*r*(.6+s.u[2]),c.y+Math.sin(an*1.3)*r*.7+a*.2,c.z+Math.sin(an)*r*(.6+s.u[2]));const q=(.05+.2*Math.sin(a*PI))*(o.s||1);s.scale.set(q,q,1);s.material.opacity=Math.sin(a*PI);});}
function tufts(t,t0,c){TUFT.forEach((s,i)=>{const st=t0+i*.04,a=t-st;if(a<0||a>1.6)return;s.visible=true;const vx=(s.u[0]-.5)*1.6,vz=(s.u[1]-.5)*1.6;s.position.set(c.x+vx*a,c.y+.2+1.4*a-4.9*a*a*.5,c.z+vz*a);if(s.position.y<.35)s.position.y=.35;s.material.rotation=s.u[2]*6+a*3*(s.u[0]-.5);const q=.13+.05*s.u[2];s.scale.set(q,q,1);});}
// ---------- light moods (day, then golden sunset for the ending)
const MOOD={day:{a:0x2f7fe0,b:0x8cc6f5,c:0xe8f5fb,sc:0xfff0c8,sd:[-.55,.55,.6],sun:0xfff0d0,si:2.7,h:1.55,hc:0xcfe6ff,hg:0x8f9a5a,fog:0xc6e2f2,tint:[1.02,1,.97],hill:[0x7fa9c8,0x86b496,0x84b568],cl:0xffffff},
 eve:{a:0x4a4a9a,b:0xf08a6a,c:0xffd27a,sc:0xffb050,sd:[.8,.13,-.5],sun:0xffb066,si:3.0,h:1.15,hc:0xd9b8e8,hg:0xa86a4a,fog:0xf5b98a,tint:[1.06,.97,.9],hill:[0x9a7aa8,0xa8808a,0x9a8a5a],cl:0xffc9b0}};
function mood(n){const m=MOOD[n],u=skyM.uniforms;u.a.value.setHex(m.a);u.b.value.setHex(m.b);u.c.value.setHex(m.c);u.sc.value.setHex(m.sc);u.sd.value.set(...m.sd);sun.color.setHex(m.sun);sun.intensity=m.si;hemi.intensity=m.h;hemi.color.setHex(m.hc);hemi.groundColor.setHex(m.hg);scene.fog.color.setHex(m.fog);PU.tint.value.setRGB(...m.tint);hillM.forEach((q,i)=>q.color.setHex(m.hill[i]));CL.forEach(c=>c.material.color.setHex(m.cl));}
// ---------- camera
let SHK=0,LK=[0,0,0];function CAM(p,l,fov=46,o={}){LK=l;camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);const d=o.foc||Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.F.value=d;PU.K.value=o.blur??17;camera.updateProjectionMatrix();}
const mixA=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u)),V3=(a)=>new THREE.Vector3(...a);
const hit=(t,a,s=.05,r=5)=>t>a?s*Math.exp(-(t-a)*r):0;
// ---------- materials + signs
const M={mint:GL(0x7fd3bf,.32,.05),mintD:GL(0x3f9f8a,.3,.05),gold:GL(0xf0b429,.18,.85),cream:GL(0xfff3dc,.4),red:GL(0xc8261e,.22,.1),chrome:GL(0xdfe5ec,.12,.95),black:GL(0x1b1d22,.3,.2),
 wood:LM(0xffffff,{map:rep(TX.wood,1,1)}),woodD:LM(0x8a6a4a,{map:rep(TX.wood,1,1)}),plank:LM(0xb8946a,{map:rep(TX.wood,3,3)}),brown:LM(0x9a6a44),rust:LM(0x7a4a2e),dirtyW:LM(0xd8c7a6),
 roof:LM(0xffffff,{map:rep(TX.tiles,1.4,1.4)}),stone:LM(0xffffff,{map:rep(TX.stone,2,1)}),glassB:LM(0x9fd3ec),lamp:new THREE.MeshBasicMaterial({color:0xfff2c8}),leather:GL(0x6b3a22,.5,.05),pink:LM(0xff8fb0),green:LM(0x5f9c36)};
const mirT=ctex(128,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#e8f6ff');g.addColorStop(1,'#9fcbe6');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.moveTo(20,h);x.lineTo(70,0);x.lineTo(92,0);x.lineTo(42,h);x.fill();x.beginPath();x.moveTo(60,h);x.lineTo(110,0);x.lineTo(118,0);x.lineTo(68,h);x.fill();});M.mir=new THREE.MeshBasicMaterial({map:mirT});
const checkT=ctex(256,256,(x,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#1d1d24':'#f6f2ea';x.fillRect(i*32,j*32,32,32);}});M.check=GL(0xffffff,.18,.05,{map:rep(checkT,3,3)});
// ---------- shop textures (painted wood siding, wallpaper, panelled doors, fitted signs)
function signT(word,bg,fg,o={}){return ctex(1536,384,(x,w,h)=>{
 if(o.shabby){for(let i=0;i<4;i++){const y=i*h/4,v=R(.85,1.1);x.fillStyle=`rgb(${122*v},${80*v},${46*v})`;x.fillRect(0,y,w,h/4);for(let j=0;j<40;j++){x.fillStyle=`rgba(40,22,10,${R(.08,.25)})`;x.fillRect(0,y+R(0,h/4),w,R(1,3));}x.fillStyle='rgba(30,16,6,.75)';x.fillRect(0,y+h/4-3,w,4);x.fillStyle='rgba(255,230,190,.12)';x.fillRect(0,y,w,3);}
   for(const nx of[30,w-30])for(let i=0;i<4;i++){x.fillStyle='#3a2a1a';x.beginPath();x.arc(nx,i*h/4+h/8,6,0,7);x.fill();}
   x.font=`900 ${o.size||190}px Bitter`;x.textBaseline='middle';const chars=[...word];let tw=0;const ws=chars.map(c=>x.measureText(c).width*.98);tw=ws.reduce((a,b)=>a+b,0);let cx=(w-tw)/2;
   chars.forEach((c,i)=>{x.save();x.translate(cx+ws[i]/2,h*.44+Math.sin(i*2.1)*9);x.rotate(Math.sin(i*1.7)*.09-.03);x.textAlign='center';x.fillStyle='rgba(0,0,0,.35)';x.fillText(c,5,6);x.fillStyle='#f3e2bf';x.fillText(c,0,0);
     x.globalCompositeOperation='destination-out';for(let k=0;k<6;k++){x.beginPath();x.arc(R(-40,40),R(-60,60),R(2,6),0,7);x.fill();}x.globalCompositeOperation='source-over';
     if(i%3==1){x.fillStyle='#f3e2bf';x.fillRect(-4,60,7,R(20,45));x.beginPath();x.arc(-.5,60+40,5,0,7);x.fill();}x.restore();cx+=ws[i];});
   x.font='italic 700 58px Bitter';x.textAlign='center';x.fillStyle='#e9d3a8';x.save();x.translate(w*.62,h*.86);x.rotate(-.05);x.fillText('haircuts (cheap)',0,0);x.restore();
   x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(0,0);x.lineTo(150,0);x.lineTo(0,64);x.closePath();x.fill();x.globalCompositeOperation='source-over';return;}
 const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2b7a62');g.addColorStop(1,'#123f33');x.fillStyle=g;x.fillRect(0,0,w,h);
 const gold=(y0,y1)=>{const q=x.createLinearGradient(0,y0,0,y1);q.addColorStop(0,'#fff4c2');q.addColorStop(.42,'#f7c63a');q.addColorStop(.55,'#b8800f');q.addColorStop(1,'#ffe08a');return q;};
 x.strokeStyle=gold(0,h);x.lineWidth=14;x.strokeRect(20,20,w-40,h-40);x.lineWidth=4;x.strokeRect(42,42,w-84,h-84);
 for(const[cx,cy]of[[42,42],[w-42,42],[42,h-42],[w-42,h-42]]){x.fillStyle=gold(cy-20,cy+20);x.beginPath();x.arc(cx,cy,16,0,7);x.fill();}
 let sz=o.size||200;x.font=`900 ${sz}px Bitter`;while(x.measureText(word).width>w-300){sz-=6;x.font=`900 ${sz}px Bitter`;}
 x.textAlign='center';x.textBaseline='middle';const ty=h*.42;x.fillStyle='rgba(0,0,0,.55)';x.fillText(word,w/2+8,ty+10);x.lineWidth=10;x.strokeStyle='#5a3a06';x.strokeText(word,w/2,ty);x.fillStyle=gold(ty-sz/2,ty+sz/2);x.fillText(word,w/2,ty);
 x.save();x.beginPath();x.rect(0,ty-sz/2,w,sz*.35);x.clip();x.fillStyle='rgba(255,255,255,.35)';x.fillText(word,w/2,ty);x.restore();
 x.font='700 54px Bitter';x.fillStyle=gold(h*.78-27,h*.78+27);x.fillText('B A R B E R   S H O P',w/2,h*.8);x.fillRect(w/2-560,h*.8-3,200,5);x.fillRect(w/2+360,h*.8-3,200,5);
 x.font='italic 600 34px Bitter';x.fillText('est.',120,h*.42-20);x.fillText('1899',120,h*.42+22);x.fillText('fine',w-120,h*.42-20);x.fillText('cuts',w-120,h*.42+22);});}
// window-box plants: leafy rosettes with real petal flowers (geraniums for Neat, tired droopy ones for Shaggy)
const LEAF=new THREE.SphereGeometry(1,10,6),PET=new THREE.SphereGeometry(1,10,6);
function plants(b,cx,y,z,len,rich){const lv=rich?[GL(0x3f9a3a,.5),GL(0x5bb04a,.5),GL(0x2f7f34,.5)]:[LM(0x7a8a3a),LM(0x9a8a4a),LM(0x6a7a34)],fl=rich?[GL(0xe8322a,.35),GL(0xffffff,.4),GL(0xff6f9a,.35)]:[LM(0xd8b04a),LM(0xb07a4a)],ctr=LM(0xffd23a);
  const n=Math.round(len/.42);for(let i=0;i<n;i++){const px=cx-len/2+(i+.5)*len/n;
    for(let k=0;k<14;k++){const a=k*2.4+i,r=R(.03,.14),tilt=rich?R(.25,.8):R(1.0,1.5);b.a(LEAF,lv[k%3],[px+Math.cos(a)*r,y+R(.04,.16),z+Math.sin(a)*r*.8],[tilt*Math.sin(a),a,tilt*Math.cos(a)],[.08,.016,.16]);}
    const nf=rich?4:(i%2?1:0);for(let f=0;f<nf;f++){const fx=px+R(-.13,.13),fz=z+R(-.09,.09),fy=y+(rich?R(.26,.4):R(.08,.16)),m=fl[(i+f)%fl.length];b.cyl(.008,.008,fy-y,lv[2],[fx,y+(fy-y)/2,fz]);
      for(let q=0;q<5;q++){const a=q*1.2566;for(const[ox,oz]of(rich?[[0,0],[.05,.03],[-.04,.04]]:[[0,0]])){b.a(PET,m,[fx+ox+Math.cos(a)*.03,fy+(ox?-.02:0),fz+oz+Math.sin(a)*.03],[0,-a,rich?0:.6],[.032,.012,.024]);}}b.a(PET,ctr,[fx,fy+.01,fz],null,[.016,.012,.016]);}}}
function q2(x,sz){const q=x.createLinearGradient(0,-sz/2,0,sz/2);q.addColorStop(0,'#fff6c0');q.addColorStop(.45,'#ffd23a');q.addColorStop(.56,'#c98a12');q.addColorStop(1,'#ffdd70');return q;}
const sidingT=(base,line,wear)=>ctex(512,512,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<10;i++){const y=i*51.2;const g=x.createLinearGradient(0,y,0,y+51);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(.85,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.28)');x.fillStyle=g;x.fillRect(0,y,w,51.2);x.fillStyle=line;x.fillRect(0,y+48,w,3.5);}
  for(let i=0;i<120;i++){x.fillStyle=`rgba(0,0,0,${R(.02,.06)})`;x.fillRect(R(0,w),R(0,h),R(30,160),1.5);}
  if(wear){for(let i=0;i<26;i++){const a=R(0,w),b=R(0,h),r=R(8,30);x.fillStyle='#9a7650';x.beginPath();for(let q=0;q<9;q++)x.lineTo(a+Math.cos(q*.7)*r*R(.5,1.2),b+Math.sin(q*.7)*r*R(.4,.9));x.fill();x.strokeStyle='rgba(60,40,20,.5)';x.lineWidth=1.5;x.stroke();}for(let i=0;i<14;i++){const a=R(0,w);x.fillStyle='rgba(90,70,40,.18)';x.fillRect(a,R(0,h),R(6,14),R(60,200));}}},[1,1]);
const paperT=(a,b,stain)=>ctex(256,256,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle=b;x.fillRect(i*32+10,0,12,h);}x.fillStyle=b;for(let i=0;i<8;i++)for(let j=0;j<4;j++){x.save();x.translate(i*32+16,j*64+32);x.rotate(PI/4);x.fillRect(-6,-6,12,12);x.restore();}
  if(stain){for(let i=0;i<6;i++){const g=x.createRadialGradient(R(0,w),R(0,h),2,R(0,w),R(0,h),R(30,70));g.addColorStop(0,'rgba(120,90,40,.25)');g.addColorStop(1,'rgba(120,90,40,0)');x.fillStyle=g;x.fillRect(0,0,w,h);}}},[1,1]);
const doorT=(c,dk)=>ctex(256,512,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);const pn=(a,b,cw,ch)=>{x.fillStyle=dk;x.fillRect(a,b,cw,ch);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(a,b,cw,5);x.fillRect(a,b,5,ch);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(a,b+ch-5,cw,5);x.fillRect(a+cw-5,b,5,ch);};
  x.fillStyle='#bfe3f2';x.fillRect(30,30,w-60,210);x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.moveTo(50,230);x.lineTo(150,40);x.lineTo(180,40);x.lineTo(80,230);x.fill();x.strokeStyle=dk;x.lineWidth=10;x.strokeRect(30,30,w-60,210);x.beginPath();x.moveTo(w/2,30);x.lineTo(w/2,240);x.stroke();
  pn(30,270,90,200);pn(136,270,90,200);});
const awnT=(a,b,fade)=>{const t=ctex(512,256,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?a:b;x.fillRect(i*64,0,64,200);x.beginPath();x.arc(i*64+32,200,32,0,PI);x.fill();}const g=x.createLinearGradient(0,0,0,200);g.addColorStop(0,'rgba(0,0,0,.18)');g.addColorStop(1,'rgba(255,255,255,.08)');x.fillStyle=g;x.fillRect(0,0,w,200);
  if(fade){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(120,90,60,.35)';x.fillRect(0,0,w,h);for(let i=0;i<5;i++){x.fillStyle='rgba(70,50,30,.3)';x.beginPath();x.arc(R(0,w),R(0,200),R(10,26),0,7);x.fill();}x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(300,120);x.lineTo(340,230);x.lineTo(360,140);x.fill();x.globalCompositeOperation='source-over';}});return t;};
const stripeT=(c,fade)=>ctex(128,256,(x,w,h)=>{x.fillStyle=fade?'#e9dfc8':'#ffffff';x.fillRect(0,0,w,h);const cols=fade?['#b0574a','#7a8aa0']:['#d8261e','#1f4fa8'];for(let i=-4;i<8;i++){x.fillStyle=cols[(i+8)%2];x.beginPath();x.moveTo(0,i*48);x.lineTo(w,i*48+64);x.lineTo(w,i*48+88);x.lineTo(0,i*48+24);x.fill();}},[1,1]);
// ---------- one barbershop: local front at z=0 facing +z, width along x (7.4), depth into -z
function barberChair(b,x,z,rich,ry=0){const c=Math.cos(ry),s=Math.sin(ry),P=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c];
  if(rich){b.cyl(.34,.42,.12,M.chrome,P(0,.36,0));b.cyl(.09,.09,.3,M.chrome,P(0,.52,0));b.rbox(.78,.2,.72,.08,M.red,P(0,.74,0),[0,ry,0]);b.rbox(.76,.86,.18,.08,M.red,P(0,1.22,-.32),[-.12,ry,0]);b.rbox(.44,.24,.14,.06,M.red,P(0,1.76,-.36),[0,ry,0]);for(let i=0;i<4;i++)b.box(.02,.7,.01,GL(0x9a1a14,.3),P(-.27+i*.18,1.22,-.22),[-.12,ry,0]);
    for(const q of[-1,1]){b.box(.1,.08,.6,M.chrome,P(q*.44,1.0,-.02),[0,ry,0]);b.box(.06,.2,.06,M.chrome,P(q*.44,.88,.22),[0,ry,0]);}b.box(.6,.06,.3,M.chrome,P(0,.42,.46),[0,ry,0]);b.sph(.05,M.gold,P(.44,1.05,.27));b.sph(.05,M.gold,P(-.44,1.05,.27));}
  else{for(const q of[-1,1])for(const r of[-1,1])b.box(.07,.45,.07,M.woodD,P(q*.32,.52,r*.28),[0,ry,0]);b.rbox(.74,.08,.66,.03,M.wood,P(0,.76,0),[0,ry,.04]);b.rbox(.74,.8,.08,.03,M.woodD,P(0,1.18,-.32),[-.08,ry,.05]);b.box(.5,.06,.06,M.woodD,P(0,.45,.3),[0,ry,0]);}}
function shop(o){const g=G(scene),b=new Bld(),W=o.wall,T=o.trim,rich=o.rich,IW=o.inWall,PN=o.panel;
  // floor, step, boardwalk
  b.box(7.4,.3,6,o.floor,[0,.15,-2.8]);b.box(8.2,.16,1.7,o.deck,[0,.08,.85]);for(let i=0;i<14;i++)b.box(.02,.01,1.7,LM(0x6b4a30),[-4.0+i*.6,.162,.85]);
  // walls: siding outside, wallpaper + wainscot inside
  b.box(7.4,3.4,.25,W,[0,1.85,-5.7]);for(const s of[-1,1])b.box(.25,3.4,5.8,W,[s*3.6,1.85,-2.8]);b.box(7.7,.25,6.3,o.ceil,[0,3.66,-2.8]);
  b.box(7.0,2.2,.04,IW,[0,2.4,-5.56]);for(const s of[-1,1])b.box(.04,2.2,5.6,IW,[s*3.46,2.4,-2.8]);
  b.box(7.0,1.0,.06,PN,[0,.8,-5.54]);for(const s of[-1,1])b.box(.06,1.0,5.6,PN,[s*3.45,.8,-2.8]);b.box(7.0,.06,.1,T,[0,1.32,-5.52]);for(const s of[-1,1])b.box(.1,.06,5.6,T,[s*3.44,1.32,-2.8]);
  b.box(7.0,.12,.1,T,[0,3.46,-5.5]);
  // side gable roof behind the false front
  const rs=new THREE.Shape([new THREE.Vector2(-3.9,0),new THREE.Vector2(0,1.5),new THREE.Vector2(3.9,0)]);b.a(new THREE.ExtrudeGeometry(rs,{depth:6.0,bevelEnabled:false}).translate(0,0,-6.0),o.roof,[0,3.75,.0]);
  // storefront: pilasters with bases and capitals, bulkhead under the window, transom panes, door frame
  for(const xx of[-3.6,1.0,3.6]){b.box(.38,3.3,.36,T,[xx,1.95,.02]);b.box(.5,.35,.46,T,[xx,.48,.04]);b.box(.5,.2,.46,T,[xx,3.25,.04]);b.box(.04,2.4,.38,o.trim2,[xx-.1,1.95,.03]);b.box(.04,2.4,.38,o.trim2,[xx+.1,1.95,.03]);}
  b.box(4.4,.7,.24,o.bulk,[-1.3,.65,0]);b.box(4.6,.12,.38,T,[-1.3,1.05,.04]);for(let i=0;i<3;i++)b.box(1.25,.42,.05,o.trim2,[-2.75+i*1.45,.65,.13]);
  b.box(4.4,.1,.12,T,[-1.3,2.72,.01]);for(let i=1;i<6;i++)b.box(.06,.36,.1,T,[-3.5+i*.73,2.92,.01]);b.box(4.4,.08,.12,T,[-1.3,1.12,.01]);
  b.box(2.5,.14,.2,T,[2.3,2.72,.02]);
  // cornice with brackets, false front
  b.box(8.0,1.9,.26,W,[0,4.5,.05]);b.box(8.4,.22,.5,T,[0,5.52,.12]);b.box(8.2,.1,.4,o.trim2,[0,5.38,.1]);for(let i=0;i<11;i++)b.box(.14,.3,.3,T,[-3.9+i*.78,5.25,.15]);
  b.box(8.0,.16,.36,T,[0,3.62,.1]);b.box(6.8,1.75,.1,T,[0,4.5,.17]);
  // wall lamps beside the door
  for(const lx of[.75,3.95])if(o.lamps){b.box(.05,.3,.05,M.black,[lx,2.55,.3]);b.lat([[0,0],[.12,0],[.14,.22],[.06,.32],[0,.32]],M.black,[lx,2.25,.35]);b.sph(.08,M.lamp,[lx,2.36,.35]);}
  {const hx=4.35;b.box(.04,.04,.5,M.black,[hx,3.05,.25]);b.cyl(.004,.004,.45,M.black,[hx,2.82,.48]);b.lat([[0,0],[.16,.02],[.2,.18],[0,.18]],o.rich?M.gold:M.rust,[hx,2.45,.48]);plants(b,hx,2.62,.48,.3,o.rich);}
  // door leaf (panelled, swung open inside)
  const dm=GL(0xffffff,.45,0,{map:o.door});b.box(.07,2.35,1.05,dm,[3.38,1.5,-.6]);b.sph(.05,M.gold,[3.32,1.4,-1.0]);
  // flower box
  b.rbox(4.3,.3,.4,.05,o.rich?M.cream:M.woodD,[-1.3,.45,.32]);b.box(4.1,.04,.32,LM(0x4a3020),[-1.3,.61,.32]);plants(b,-1.3,.62,.32,4.0,o.rich);
  // back wall: shelves with bottles, clock, framed pictures, sink
  b.box(4.4,.08,.35,T,[-1.0,1.6,-5.45]);b.box(4.4,.08,.35,T,[-1.0,2.3,-5.45]);
  for(let i=0;i<10;i++){const m=[M.red,M.mint,M.gold,M.glassB,M.pink][i%5],x0=-3.0+i*.42;b.cyl(.07,.08,.26,m,[x0,1.78,-5.42]);b.sph(.05,M.black,[x0,1.95,-5.42]);if(i%2)b.cyl(.06,.06,.22,m,[x0+.1,2.45,-5.42]);}
  b.cyl(.42,.42,.08,T,[2.0,2.75,-5.52],[PI/2,0,0],28);b.cyl(.36,.36,.09,M.cream,[2.0,2.75,-5.5],[PI/2,0,0],28);b.box(.04,.28,.02,M.black,[2.0,2.86,-5.45]);b.box(.2,.04,.02,M.black,[2.08,2.75,-5.45],[0,0,o.rich?0:-.9]);
  for(const[px,py]of[[-2.9,3.05],[-1.6,3.05]]){b.box(.62,.5,.05,T,[px,py,-5.5]);}
  b.box(.04,1.0,.6,o.rich?M.chrome:M.rust,[-3.4,1.9,-1.2]);
  // mirror + counter on the door-side wall
  b.box(.1,1.5,1.9,T,[3.44,1.95,-3.3]);b.box(.06,1.32,1.72,o.rich?M.mir:LM(0xa9bcbf),[3.4,1.95,-3.3]);if(!o.rich){b.box(.03,1.2,.03,M.black,[3.36,2.0,-3.0],[.5,0,0]);b.box(.03,.7,.03,M.black,[3.36,1.7,-3.5],[-.7,0,0]);}
  b.rbox(.5,.9,2.4,.04,o.rich?M.mintD:M.woodD,[3.2,.75,-3.3]);b.rbox(.58,.07,2.48,.03,o.rich?M.cream:M.wood,[3.2,1.22,-3.3]);b.cyl(.16,.12,.1,o.rich?M.chrome:M.rust,[3.15,1.28,-2.6]);
  for(const cz of(o.chairs||[]))barberChair(b,cz[0],cz[1],rich);
  // hanging lamps
  for(const lx of[-2.2,.4]){b.cyl(.01,.01,.5,M.black,[lx,3.3,-2.6]);b.lat([[0,0],[.22,-.02],[.2,.18],[.05,.26],[0,.26]],T,[lx,2.85,-2.6]);b.sph(.08,M.lamp,[lx,2.86,-2.6]);}
  if(o.boarded){for(const[a,r]of[[-.4,.35],[.4,-.3]])b.box(1.2,.16,.05,M.wood,[-2.95,1.55+a*.2,.12],[0,0,r]);}
  // awning with scalloped edge, on iron arms
  const aw=new THREE.Mesh(new THREE.PlaneGeometry(4.8,1.6),new THREE.MeshStandardMaterial({map:o.awn,side:THREE.DoubleSide,roughness:.7,transparent:true,alphaTest:.5}));aw.position.set(-1.3,2.98,.66);aw.rotation.x=-PI/2+.7;aw.castShadow=true;g.add(aw);if(!o.rich)aw.rotation.z=.05;
  for(const s of[-1,1])b.box(.03,.03,1.1,M.black,[-1.3+s*2.3,2.7,.55],[-.45,0,0]);
  b.done(g,INK1,[M.lamp,M.mir]);
  // painted pictures on the back wall
  for(const[px,py,i]of[[-2.9,3.05,0],[-1.6,3.05,1]]){const pic=new THREE.Mesh(new THREE.PlaneGeometry(.52,.4),new THREE.MeshBasicMaterial({map:PICS[i+(rich?0:2)]}));pic.position.set(px,py,-5.47);g.add(pic);}
  // glass
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(4.35,1.6),new THREE.MeshStandardMaterial({color:0xcfefff,roughness:.05,metalness:.2,envMap:ENV,transparent:true,opacity:rich?.06:.1,depthWrite:false}));gl.position.set(-1.3,1.9,.02);g.add(gl);
  // sign board
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(6.4,1.6),GL(0xffffff,.35,.05,{map:o.sign,transparent:true,alphaTest:.5}));sg.position.set(0,4.5,.23);sg.rotation.z=rich?0:-.025;g.add(sg);
  // barber pole on its bracket
  const pt=o.pole;pt.wrapS=pt.wrapT=THREE.RepeatWrapping;const pole=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,1.3,24,1,true),GL(0xffffff,.15,.05,{map:pt}));pole.position.set(4.05,2.1,.38);if(!rich)pole.rotation.z=.08;g.add(pole);
  const gc=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,1.3,24,1,true),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.05,metalness:.1,envMap:ENV,transparent:true,opacity:.18,depthWrite:false}));gc.position.copy(pole.position);gc.rotation.z=pole.rotation.z;g.add(gc);
  const pb=new Bld();pb.sph(.17,rich?M.gold:M.rust,[4.05,2.82,.38]);pb.cyl(.17,.17,.1,rich?M.gold:M.rust,[4.05,2.76,.38]);pb.cyl(.17,.17,.1,rich?M.gold:M.rust,[4.05,1.44,.38]);pb.sph(.1,rich?M.gold:M.rust,[4.05,1.36,.38]);pb.box(.3,.06,.06,M.black,[3.9,2.5,.25]);pb.box(.3,.06,.06,M.black,[3.9,1.7,.25]);
  const pp=pb.done(g,INK1);if(!rich){pp.position.set(.18,.02,0);pp.rotation.z=.08;}
  const lt=new THREE.PointLight(0xffd9a0,rich?9:6,11,1.6);lt.position.set(-1,3.0,-2.6);g.add(lt);
  g.pt=pt;g.lt=lt;return g;}
const PICS=[0,1,2,3].map(i=>ctex(128,100,(x,w,h)=>{x.fillStyle=['#f6efe0','#e9f3ef','#d8c8a8','#cdbb98'][i];x.fillRect(0,0,w,h);x.fillStyle='#fff';x.strokeStyle='#1a1210';x.lineWidth=3;x.beginPath();x.arc(64,58,24,0,7);x.fill();x.stroke();x.fillStyle=['#1c1c2a','#6a3a1a','#8a5a2a','#3a2418'][i];x.beginPath();x.ellipse(64,42,27,14,0,PI,0);x.fill();x.stroke();x.fillStyle='#1a1210';x.fillRect(55,56,4,4);x.fillRect(69,56,4,4);}));
M.mintS=LM(0xffffff,{map:rep(sidingT('#86d6c2','#3f8f7c'),1.6,1)});M.dirtS=LM(0xffffff,{map:rep(sidingT('#d7c39c','#7a5a3a',1),1.6,1)});
const NS=shop({rich:1,lamps:1,wall:M.mintS,trim:M.gold,trim2:GL(0xfff3dc,.35),bulk:LM(0xffffff,{map:rep(TX.brick,1.2,.4)}),floor:M.check,ceil:M.cream,deck:LM(0xffffff,{map:rep(TX.stone,4,1)}),roof:LM(0xffffff,{map:rep(TX.tiles,1,1)}),
  inWall:LM(0xffffff,{map:rep(paperT('#bfe9dc','#a6dccb'),3,1)}),panel:GL(0x2f8f7a,.4),door:doorT('#2f9f8a','#1f6f5e'),sign:signT("Neat's",0,0,{size:210}),pole:stripeT(),awn:awnT('#d8261e','#fff8ec'),chairs:[[-2.5,-2.1],[-.3,-2.1]]});
NS.position.set(-4.4,0,37.5);NS.rotation.y=PI/2;
const SS=shop({wall:M.dirtS,trim:LM(0x7a5236),trim2:LM(0x5e3f2a),bulk:M.woodD,floor:M.plank,ceil:M.woodD,deck:LM(0xffffff,{map:rep(TX.wood,4,1)}),roof:LM(0x8a7a6a,{map:rep(TX.tiles,1,1)}),boarded:1,
  inWall:LM(0xffffff,{map:rep(paperT('#d9c9a2','#c9b68a',1),3,1)}),panel:M.woodD,door:doorT('#7a5236','#5a3a24'),sign:signT("Shaggy's",0,0,{shabby:1,size:215}),pole:stripeT(0,1),awn:awnT('#9a6a5a','#e6d6b6',1),chairs:[[-1.3,-2.0]]});
SS.position.set(4.4,0,37.5);SS.rotation.y=-PI/2;
{// Shaggy's shop is tired: cobwebs, hair on the floor, a broom, a crack in the window frame
 const b=new Bld(),hm=LM(0x6b4423);for(let i=0;i<14;i++)b.sph(R(.06,.12),hm,[R(-2.6,0),.32,R(-3,-1)],[1.4,.3,1]);b.cyl(.025,.025,1.5,M.woodD,[-3.2,1.0,-4.9],[0,0,.35]);b.box(.4,.3,.08,M.brown,[-2.95,.28,-4.9],[0,0,.35]);
 for(let i=0;i<5;i++)b.box(.012,.6,.012,LM(0xeeeeee),[-3.45+i*.03,3.25,-5.45+i*.08],[0,0,.7+i*.15]);b.done(SS,null);}
// ---------- the rest of the village street (cottage shops, fences, lamp posts)
{const b=new Bld();const C2=[LM(0xf3d9b0),LM(0xd98c6a),LM(0xa9c9e0),MAT.cream,LM(0xe8b86a),MAT.brick];
 for(const[x,z,s,ri,w]of[[-8,25.5,1.3,0,0],[-8,49.2,1.3,0,1],[-8.3,57.5,1.2,0,2],[8,25.4,1.3,1,3],[8,49.6,1.3,1,4],[8.3,58,1.2,1,5],[-8.6,17,1.2,0,3],[8.6,16.5,1.2,1,1]])house(b,x,0,z,s,C2[w],w%2?MAT.slate:MAT.thatch,ri?-PI/2:PI/2);
 for(const z of[30.5,44.5,63])for(const s of[-1,1]){b.cyl(.06,.08,3.4,M.black,[s*4.25,1.7,z]);b.box(.3,.4,.3,M.black,[s*4.25,3.5,z]);b.sph(.13,M.lamp,[s*4.25,3.5,z]);b.box(.4,.06,.4,M.black,[s*4.25,3.74,z]);}
 for(const[x,z]of[[-4.3,32.2],[4.3,43]]){b.box(.5,.5,.5,M.wood,[x,.25,z]);b.box(.45,.45,.45,M.woodD,[x+.1,.72,z+.05],[0,.4,0]);}
 b.done(scene,INK1,[M.lamp]);}
const TOWNTREE=[[-13.5,32],[-13.5,44],[13.5,31.5],[13.5,45],[-12.5,21],[12.5,20.5]].map(([x,z],i)=>{const m=add(scene,[T1,T2,T3][i%3],leafM,[x,0,z]);m.scale.setScalar(1.3);add(m,trunkG,trunkM);return m;});
// ---------- props: scissors, comb, hand mirror, the bird
function mkScissors(){const g=G(scene),bl=[];for(const s of[-1,1]){const p=G(g),b=new Bld();b.box(.03,.26,.012,M.chrome,[0,.15,0]);b.a(new THREE.ConeGeometry(.016,.06,6),M.chrome,[0,.31,0]);b.tor(.045,.012,M.red,[s*.03,-.04,0]);b.done(p,INK(.006));bl.push(p);p.s=s;}
  g.set=(open)=>bl.forEach(p=>p.rotation.z=p.s*open*.35);g.visible=false;return g;}
const SCI=mkScissors(),SCI2=mkScissors();
const MIR=(()=>{const g=G(scene),b=new Bld();b.cyl(.16,.16,.03,M.gold,[0,0,0],[PI/2,0,0],28);b.cyl(.13,.13,.035,M.chrome,[0,0,.002],[PI/2,0,0],28);b.box(.05,.22,.03,M.gold,[0,-.26,0]);b.done(g,INK(.006));g.visible=false;return g;})();
const BIRD=(()=>{const g=G(scene),b=new Bld(),bd=LM(0xf2b64a),dk=LM(0x2a1c14);b.sph(.11,bd,[0,.1,0],[1,.85,1.2]);b.sph(.075,bd,[0,.2,.09]);b.a(new THREE.ConeGeometry(.03,.07,8),LM(0xff7a1e),[0,.2,.18],[PI/2,0,0]);for(const s of[-1,1]){b.sph(.018,dk,[s*.045,.23,.15]);b.sph(.05,LM(0xe09a2a),[s*.1,.11,-.01],[.4,.7,1.1]);}b.box(.05,.02,.12,LM(0xe09a2a),[0,.12,-.14],[.5,0,0]);b.done(g,INK(.008));g.visible=false;return g;})();
// ---------- cast (flat puppets, same as the train video)
const STR=pup({coat:'#a35a2a',shirt:'#f4e6c8',lapel:1,kerchief:'#2f6fbf',buttons:'#3a2416',flaps:1,hairS:'wild',hair:'#6a4a2a',beard:'#6a4a2a',must:'#6a4a2a',glove:'#f1e6d0',boot:'#4a2e1c',stitch:1});
const STR2=pup({coat:'#a35a2a',shirt:'#f4e6c8',lapel:1,kerchief:'#2f6fbf',buttons:'#3a2416',flaps:1,hairS:'slick',hair:'#5a3418',glove:'#f1e6d0',boot:'#4a2e1c',stitch:1});
const NEAT=pup({coat:'#fbfbf6',collar:'mandarin',collarC:'#fbfbf6',dbl:'#2f9f8a',bowtie:'#d8322a',hairS:'slick',hair:'#1c1c2a',must:'#1c1c2a',glove:'#ffffff',boot:'#1a1a1a',pens:1,stitch:1});
const SHAG=pup({coat:'#e7c88a',plaid:1,apron:'#5f8aa0',stains:1,hairS:'botched',hair:'#8a5a2a',stubble:1,freckles:1,glove:'#f1e6d0',boot:'#6b4423',stitch:1});
const CR=[pup({...OUTFIT.farmer}),pup({...OUTFIT.woman}),pup({...OUTFIT.baker}),pup({...OUTFIT.kid})];
const EXN=[OUTFIT.oldwoman,OUTFIT.pastry,OUTFIT.farmer,{...OUTFIT.woman,coat:'#c0392b',hair:'#3a2418'},OUTFIT.professor,{...OUTFIT.kid,coat:'#e8a030'},OUTFIT.baker,{...OUTFIT.digger,glasses:0}];
const EX=EXN.map(o=>pupExtra(o,{lw:1.5}));
const MAIN=[STR,STR2,NEAT,SHAG,...CR];
// the long Friday line: clones of the extras
const PIN=[[0xe03a2e,-6.6,37.5],[0x2f9f8a,6.6,37.5]].map(([c,x,z])=>{const g=G(scene),b=new Bld(),m=GL(c,.2,.1);b.lat([[0,0],[.35,1.0],[.9,1.9],[.95,2.4],[.7,2.9],[0,3.15]],m,[0,0,0]);b.sph(.42,GL(0xffffff,.2),[0,2.45,0]);b.done(g,INK1);g.position.set(x,6,z);g.visible=false;g.home=[x,z];return g;});
const ROUTE=(()=>{const pts=[[3.3,38.7],[3.3,21],[12,21],[12,31]].map(([x,z])=>V3([x,.12,z]));const cur=new THREE.CurvePath();for(let i=0;i<pts.length-1;i++)cur.add(new THREE.LineCurve3(pts[i],pts[i+1]));const geo=new THREE.TubeGeometry(cur,240,.16,8,false);const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xff3b3b,fog:false}));m.visible=false;scene.add(m);m.n=geo.index.count;return m;})();
const LINE=[];{const path=[[3.3,38.7],[3.3,21],[12,21],[12,31]];const pts=[];let acc=0;for(let i=0;i<path.length-1;i++){const[a,b]=[path[i],path[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=(i?1.05-acc:0);d<L;d+=1.05){pts.push([a[0]+(b[0]-a[0])*d/L,a[1]+(b[1]-a[1])*d/L]);acc=L-d;}}
 pts.forEach((p,i)=>{const e=EX[i%8],g=e.g.clone();scene.add(g);g.visible=false;g.p=[p[0]+(i%3-1)*.12,p[1]];LINE.push(g);});}
// ---------- helpers
const GY=(x,z)=>{const ax=Math.abs(x);if(z>33.7&&z<41.3){if(ax>=4.35&&ax<10.2)return .3;if(ax>=2.65&&ax<4.35)return .16;}return .02;};
const ph=(P,t,x,z,beats,o={})=>{P._fix=!!o.fwd;if(o.fwd){const dx=camera.position.x-x,dz=camera.position.z-z,L=Math.hypot(dx,dz)||1;x+=dx/L*o.fwd;z+=dz/L*o.fwd;}pput(P,x,z,{y:o.y??GY(x,z),s:o.s||1,flip:o.flip});prun(P,t,beats,{});};
function pcan(P,cx,cy){P.g.updateMatrixWorld(true);const u=(cx/P.W-.5)*(P.pl.scale.x),v=1-cy/P.H;P.pl.updateMatrixWorld(true);return new THREE.Vector3(u*P.HT*P.W/P.H,(v-.5)*P.HT,.02).applyMatrix4(P.pl.matrixWorld);}
const headTop=(P,dy=0)=>pcan(P,360,250+dy);
function holdS(S,P,side,open,o={}){P.g.updateMatrixWorld(true);const h=phand(P,side);S.visible=true;S.position.copy(h);S.position.y+=o.dy||.05;S.lookAt(camera.position);S.rotateZ(o.rz??.6);S.set(open);S.scale.setScalar(o.s||1);}
const snip=(t,a)=>{const q=fr((t-a)/.53);return t<a?.9:Math.abs(Math.cos(q*PI))*.9;};
const sd=(dx,dz)=>{const r=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0);return(dx*r.x+dz*r.z)>=0?1:-1;};
const crowd=(t,list)=>list.forEach(([e,x,z,o])=>pidle(EX[e],t,x,z,{ph:e*1.3,y:GY(x,z),...(o||{})}));
const W1=(sh,a)=>sh.localToWorld(V3(a));
const NEATSIT=[-6.5,37.8],SHCH=[6.4,36.2];
let EVE=0;
const SH=[
// 0 A stranger walked past the best barbershop in town. (Neat waves him in; he walks right past)
[0,(t,d,u)=>{const z=32.6+1.3*t;ph(STR,t,-1.4,z,[[-1,'down',{walk:1.2,dir:sd(0,1),eyes:'open',smile:.2}],[1.6,'down',{walk:1.2,dir:sd(0,1),eyes:'smug',smirk:1}]]);dust(t,-1.4,.05,z-.3,{w:.4,d:.4,s:.3,op:.35,up:.25,rate:2});
  ph(NEAT,t,-3.85,35.3,[[-1,'present',{eyes:'happy',smile:1,mouth:.5,mouthS:'D',turn:.4}],[2.3,'shrug',{eyes:'wide',brow:'up',mouth:.4,mouthS:'O',turn:.4}]]);stars(t,headTop(NEAT,40),.35,{n:6,s:.8});
  crowd(t,[[2,2.6,30.5],[5,-2.9,30.8]]);
  const a=ez(u),dv=ez(k(t,0,2.0));CAM(mixA([1.0,13,z-12],[lerp(2.7,2.5,a),lerp(2.3,2.1,a),z-lerp(4.2,3.4,a)],dv),mixA([-1,0,z+6],[-2.4,1.35,z+1.2],dv),lerp(60,50,dv),{blur:lerp(4,11,dv),foc:lerp(16,5.2,dv)});}],
// 1 Then he sat down in a dusty little shop, where the barber's hair looked like a bird had slept in it. / On purpose.
[3.58,(t,d,u)=>{ph(STR,t,SHCH[0],SHCH[1],[[3,'down',{sit:1,eyes:'happy',smile:.8,turn:.2}],[9.45,'down',{sit:1,eyes:'smug',smirk:1,brows:1,turn:.35,look:[-1,0]}]],{y:.42,fwd:.42});
  ph(SHAG,t,7.0,37.5,[[3,'wave',{eyes:'happy',smile:1,mouth:.6,mouthS:'D',turn:-.3}],[7.9,'shrug',{eyes:'wide',brow:'up',mouth:.5,mouthS:'O',turn:-.3,sweat:.6}]]);
  const bp=pop(t,7.94,.35);if(bp>0){const hc=headTop(SHAG,50),fa=t-7.94,an=fa*5.5,R0=Math.min(.45,fa*.6);BIRD.visible=true;BIRD.position.set(hc.x+Math.cos(an)*R0,hc.y+.05+Math.sin(fa*9)*.06+R0*.3,hc.z+Math.sin(an)*R0);BIRD.scale.setScalar(Math.max(.01,bp*1.15));BIRD.lookAt(camera.position.x,BIRD.position.y,camera.position.z);BIRD.rotation.z=.3*Math.sin(t*22);
   FTH.forEach((f,i)=>{const q=fa*.9+f.u[0]*.2;if(q>1.2)return;f.visible=true;f.position.set(hc.x+(f.u[1]-.5)*q*1.2,hc.y+.2-q*.5+f.u[2]*.3,hc.z+(f.u[2]-.5)*q*1.2);f.scale.set(.09,.09,1);f.material.opacity=1-q/1.2;});}
  const a=ez(k(t,5.9,6.7)),c=pop(t,9.47,.3);const p0=mixA([.4,2.5,33.2],[2.9,1.9,35.2],ez(k(t,3.6,5.9))),p1=[5.3,1.8,38.8],p2=[3.75,1.55,36.1];CAM(mixA(mixA(p0,p1,a),p2,c),mixA(mixA([6.5,1.2,36.7],[7.0,1.4,37.5],a),[6.4,1.25,36.3],c),lerp(50,44,Math.max(a,c)),{blur:lerp(9,16,Math.max(a,c))});SHK=hit(t,7.94,.03)+hit(t,9.47,.04);}],
// 3 The town had only two barbers. (Neat's sign, then Shaggy's sign across the road)
[10.49,(t,d,u)=>{ph(NEAT,t,-3.9,35.25,[[10,'hips',{eyes:'smug',smirk:1,turn:.4}]]);ph(SHAG,t,3.95,39.8,[[10,'wave',{eyes:'happy',smile:1,mouth:.5,mouthS:'D',turn:-.2}]]);crowd(t,[[1,-3.2,42.0],[3,3.0,33.2]]);
  PIN.forEach((g,j)=>{const dp=k(t,10.6+j*.55,11.0+j*.55),bo=Math.abs(Math.sin(k(t,11.0+j*.55,11.5+j*.55)*PI))*.5*(1-k(t,11.0+j*.55,11.5+j*.55));g.visible=dp>0;g.position.set(g.home[0]*.72,lerp(16,6.4,dp*dp)+bo,g.home[1]);g.rotation.y=t*1.5;g.scale.setScalar(1.7);});
  const dv=ez(k(t,11.85,12.52));CAM(mixA([0,30,26],[-.6,2.2,41.5],dv),mixA([0,0,37.5],[-5.0,1.4,38.6],dv),lerp(58,48,dv),{blur:lerp(3,11,dv),foc:lerp(16,4,dv)});}],
// 3b Mister Neat, with the perfect hair and the shiny chairs.
[12.52,(t,d,u)=>{const a=ez(k(t,10.5,12.6)),b=ez(k(t,12.5,15.6));
  ph(NEAT,t,-5.7,38.9,[[10,'down',{eyes:'happy',smile:.8,turn:.3}],[12.5,'show',{eyes:'smug',smirk:1,turn:.4,hR:[500,330]}],[14.6,'present',{eyes:'happy',smile:1,mouth:.5,mouthS:'D',turn:.4}]]);if(t>12.5&&t<14.6)holdS(SCI2,NEAT,'R',0,{rz:1.6,s:1.2});
  stars(t,headTop(NEAT,30),.35,{n:t>13.7?10:4});if(t>14.6)stars(t+.5,W1(NS,[-1.4,1.1,-2.1]),.9,{n:10,s:1.3});
  crowd(t,[[1,-3.2,42.0],[3,3.0,33.2]]);
  const hi=[0,6.2,28.5],lo=[-2.3,1.95,39.6];CAM(mixA([-4.8,1.95,41.2],[-4.8,1.8,36.5],b),[-5.9,1.25,38.9],50,{blur:13});}],
// 4 And Mister Shaggy, with the worst haircut anyone had ever seen.
[15.79,(t,d,u)=>{ph(SHAG,t,3.95,39.8,[[15,'wave',{eyes:'happy',smile:1,mouth:.7,mouthS:'D',turn:-.2}],[17.4,'shrug',{eyes:'happy',smile:.8,mouth:.4,mouthS:'D',turn:-.2,blush:.5}]]);
  BIRD.visible=true;BIRD.position.copy(headTop(SHAG,40));BIRD.lookAt(camera.position.x,BIRD.position.y,camera.position.z);BIRD.rotation.z=.1*Math.sin(t*7);
  crowd(t,[[0,2.4,43.5,{}],[4,1.8,44.6]]);const a=ez(k(t,15.8,17.3)),c=pop(t,17.42,.35);
  CAM(mixA(mixA([.4,2.4,43.6],[1.5,1.95,41.8],a),[2.5,1.6,40.7],c),mixA([3.95,1.2,39.8],[3.95,1.35,39.8],c),lerp(48,42,c),{blur:14});SHK=hit(t,17.42,.035);}],
// 5 Everyone went to Mister Neat. Why wouldn't you? Just look at him.
[19.68,(t,d,u)=>{crowd(t,[[0,-3.15,36.6],[1,-3.05,37.7],[2,-3.2,38.8],[3,-3.0,39.9],[4,-3.15,41.0],[5,-3.05,42.1],[6,-3.2,43.2],[7,-3.0,44.3]]);
  ph(NEAT,t,-3.9,35.25,[[19,'hips',{eyes:'happy',smile:.9,turn:.4}],[22.7,'present',{eyes:'smug',smirk:1,brows:1,turn:.5,blush:.3}]]);stars(t,headTop(NEAT,40),.35,{n:t>22.7?10:3});
  const a=ez(k(t,19.7,22.6)),c=pop(t,22.73,.35);CAM(mixA(mixA([.8,2.6,47.5],[.3,2.3,39.6],a),[-1.8,1.7,36.6],c),mixA(mixA([-3.1,1.0,42.5],[-3.4,1.1,36.8],a),[-3.9,1.35,35.25],c),lerp(48,42,c),{blur:13});SHK=hit(t,22.73,.03);}],
// 6 But the stranger noticed something.
[24.01,(t,d,u)=>{ph(STR,t,SHCH[0],SHCH[1],[[24,'think',{sit:1,eyes:'open',brow:'up',look:[1,0],turn:.3}],[25.3,'chin',{sit:1,eyes:'smug',smirk:1,look:[1,0],turn:.3}]],{y:.42,fwd:.42});
  ph(SHAG,t,7.6,35.6,[[24,'down',{eyes:'closed',smile:.6,turn:.3}]]);BIRD.visible=true;BIRD.position.copy(headTop(SHAG,40));BIRD.lookAt(camera.position.x,BIRD.position.y,camera.position.z);
  ph(NEAT,t,-3.9,35.25,[[24,'hips',{eyes:'smug',smirk:1,turn:.4}]]);
  if(t<25.05){const a=ez(k(t,24.01,25.05));CAM([lerp(4.9,5.1,a),1.65,lerp(38.7,38.3,a)],[6.4,1.15,36.1],46,{blur:12});}
  else{STR.g.visible=false;const z2=ez(k(t,25.1,26.1));stars(t,headTop(NEAT,40),.3,{n:6});CAM([5.6,1.6,36.3],[-3.9,lerp(1.2,1.55,z2),35.3],lerp(30,12,z2),{blur:18,foc:9.6});}}],
// 7 A barber can't cut his own hair. Not the back. Not properly.
[26.14,(t,d,u)=>{const ws=t>28.3?Math.sin(t*14)*.5+.5:0;
  ph(NEAT,t,-7.45,35.25,[[26,'face',{eyes:'open',look:[1,-1],turn:-.5,hR:[330,250]}],[28.3,'face',{eyes:'wide',brow:'up',mouth:.5,mouthS:'O',sweat:1,turn:-.5,hR:[250+60*ws,230]}],[29.3,'scared',{eyes:'wide',brow:'sad',mouthS:'wavy',sweat:1,turn:-.4}]]);
  if(t<28.95)holdS(SCI,NEAT,'R',.5+.4*Math.sin(t*20),{rz:1.8,s:1.25});else{SCI.visible=true;const q=cl((t-28.95)/.7);SCI.position.set(lerp(-7.2,-6.5,q),Math.max(.42,1.75+2.4*q-3.7*q*q),lerp(35.4,35.95,q));SCI.rotation.set(q*9,0,q*14);SCI.scale.setScalar(1.3);if(q>=1){SCI.rotation.set(.3,0,2.6+Math.sin((t-29.65)*40)*Math.exp(-(t-29.65)*6)*.3);}}
  const c=ez(k(t,28.2,28.75));CAM(mixA([-7.6,1.62,34.2],[-5.2,2.5,38.2],c),mixA([-7.45,1.35,35.3],[-7.4,1.0,35.0],c),lerp(62,50,c),{blur:lerp(16,11,c)});SHK=hit(t,29.65,.04);}],
// 8 So who gave Mister Neat that perfect haircut? There was only one other barber in town.
[30.35,(t,d,u)=>{ph(NEAT,t,-3.9,35.25,[[30,'down',{eyes:'smug',smirk:1,turn:.4,look:[0,-1]}]]);stars(t,headTop(NEAT,40),.3,{n:6});ph(SHAG,t,3.95,39.8,[[30,'down',{eyes:'happy',smile:.8,turn:-.2}],[34.4,'wave',{eyes:'happy',smile:1,mouthS:'D',mouth:.5,turn:-.2}]]);
  BIRD.visible=true;BIRD.position.copy(headTop(SHAG,40));BIRD.lookAt(camera.position.x,BIRD.position.y,camera.position.z);crowd(t,[[2,1.6,27],[5,-2.2,30.5]]);
  const a=ez(k(t,32.9,34.4)),b=ez(u);const pos=[lerp(-2.0,-.3,a),lerp(1.65,1.8,a),lerp(36.8,35.3+b*.6,a)];
  const L1=[-3.9,1.4,35.25],L2=[3.95,1.3,39.4];const ang=a;CAM(pos,mixA(L1,L2,ang),lerp(38,46,a),{blur:lerp(16,12,a),foc:a<.5?Math.hypot(pos[0]+3.9,pos[2]-35.25):Math.hypot(pos[0]-3.95,pos[2]-39.6)});}],
// 9 Mister Shaggy. / And who gave Mister Shaggy that disaster?
[36.0,(t,d,u)=>{DIM=1-k(t,36.9,37.3);SPW=headTop(SHAG,200);SPOT.position.set(3.0,4.6,40.6);SPOT.target.position.set(3.95,1.0,39.8);ph(SHAG,t,3.95,39.8,[[36,'show',{eyes:'star',smile:1,mouth:.7,mouthS:'D',turn:-.2,hR:[520,360]}],[37.5,'down',{eyes:'happy',smile:.7,brows:1,turn:-.2,look:[0,-1]}]]);if(t<37.5)holdS(SCI,SHAG,'R',.6,{rz:.3,s:.9});
  BIRD.visible=true;BIRD.position.copy(headTop(SHAG,40));BIRD.lookAt(camera.position.x,BIRD.position.y,camera.position.z);BIRD.rotation.z=.15*Math.sin(t*8);if(t>38.3)stars(t,headTop(SHAG,0),.45,{n:4});
  const a=ez(k(t,37,39.6));CAM(mixA([2.2,1.6,40.9],[2.65,2.4,40.5],a),mixA([3.95,1.35,39.8],[3.95,1.45,39.8],a),lerp(46,42,a),{blur:15});SHK=hit(t,36.0,.04);}],
// 10 Mister Neat. (guilty)
[39.66,(t,d,u)=>{DIM=1;SPW=headTop(NEAT,200);SPOT.position.set(-2.6,4.6,36.2);SPOT.target.position.set(-3.9,1.0,35.25);ph(NEAT,t,-3.9,35.25,[[39,'scared',{eyes:'wide',brow:'sad',mouthS:'wavy',sweat:1,turn:.4,blush:.6}]]);holdS(SCI2,NEAT,'R',.3,{rz:.6,s:.9});
  const a=ez(u),dz=lerp(1.6,3.4,a),fv=2*Math.atan(.62/dz)*180/PI;CAM([-3.9+dz*.85,1.3,35.25+dz*.53],[-3.9,1.3,35.25],fv,{blur:17});SHK=hit(t,39.7,.05,4);}],
// 11 Snip. Snip. Snip. / The whole street pressed against the window.
[40.56,(t,d,u)=>{ph(STR,t,SHCH[0],SHCH[1],[[40,'down',{sit:1,eyes:'closed',smile:.3,turn:.2}],[42.3,'down',{sit:1,eyes:'open',brow:'up',smile:.2,turn:.2}]],{y:.42,fwd:.42});
  ph(SHAG,t,7.05,37.3,[[40,'point',{eyes:'angry',brow:'angry',mouthS:'teeth',mouth:.3,turn:-.4}]]);{const hp=headTop(STR,130);SCI.visible=true;SCI.position.copy(hp).add(V3([-.05,0,.2]));SCI.lookAt(camera.position);SCI.rotateZ(1.0);SCI.set(snip(t,40.56));SCI.scale.setScalar(1.1);}
  BIRD.visible=true;BIRD.position.copy(headTop(SHAG,40));BIRD.lookAt(camera.position.x,BIRD.position.y,camera.position.z);
  for(const s of[40.56,41.09,41.62])hairBurst(t,s,headTop(STR,60),30,1.3);
  const c4=[[0,3.7,35.4],[1,3.75,36.4],[2,3.65,37.4],[3,3.75,38.2]];CR.forEach((P,i)=>{const q=c4[i];ph(P,t,q[1],q[2],[[40,'down',{eyes:'wide',brow:'up',mouth:.5+.1*i,mouthS:'O',turn:.2*(i-1.5),look:[1,0]}],[43.4+i*.2,'cheer',{eyes:'star',smile:1,mouth:.7,mouthS:'D'}]]);});crowd(t,[[1,2.7,35.0],[6,2.6,38.0]]);
  const a=ez(k(t,42.15,43.4));const th=lerp(-1.45,1.25,ez(k(t,40.56,42.15))),op=[6.4-Math.cos(th)*1.6,1.85,36.25+Math.sin(th)*1.6];CAM(mixA(op,[5.8,1.5,35.3],a),mixA([6.4,1.45,36.25],[3.7,1.35,36.9],a),lerp(44,50,a),{blur:lerp(16,12,a),foc:a>.5?2.6:1.6});
  SHK=hit(t,40.6,.03,7)+hit(t,41.13,.03,7)+hit(t,41.66,.03,7);}],
// 12 Ten minutes later, the stranger stepped outside, with the best haircut the town had ever seen.
[44.66,(t,d,u)=>{const a=k(t,45.9,47.0);const x=lerp(4.6,2.9,a),z=lerp(39.8,39.6,a);ph(STR2,t,x,z,[[44,'down',{walk:a>0&&a<1?1:0,dir:0,eyes:'happy',smile:.6,turn:-.2}],[47.2,'cheer',{eyes:'star',smile:1,mouth:.7,mouthS:'D'}],[48.6,'hips',{eyes:'smug',smirk:1,brows:1,turn:-.2}]]);
  if(t>46.9)stars(t,headTop(STR2,30),.4,{n:12,s:1.2});confetti(t,47.0,V3([2.9,2.4,39.6]));
  {const g=k(t,45.5,46.0)*(1-k(t,47.8,48.6));RAYS.forEach((r,i)=>{if(g<=0)return;r.visible=true;r.material.opacity=g*.55;r.position.set(1.8,1.5+.1*i,39.8+(i-2)*.35);r.lookAt(camera.position.x,r.position.y,camera.position.z);r.rotateZ(PI/2+(i-2)*.12);});if(t>45.5&&t<47.6)dust(t,3.6,.2,39.8,{w:1.4,d:1.6,s:.6,op:.5,up:1.2,rate:.9,vx:-1.2});}
  CR.forEach((P,i)=>{const q=[[3.4,37.6],[3.4,42.0],[2.2,37.0],[2.0,42.6]][i];ph(P,t,q[0],q[1],[[44,'down',{eyes:'open',look:[1,0]}],[47.0+i*.12,i%2?'clap':'cheer',{eyes:'star',smile:1,mouth:.8,mouthS:'D',clap:i%2,jump:i==3?1:0}]]);});
  crowd(t,[[0,5.4,42.4],[4,5.6,37.2]]);
  const b=ez(u);CAM(mixA([-1.0,2.1,43.4],[-1.7,3.3,44.6],b),mixA([3.3,1.3,39.7],[3.0,1.0,39.6],b),lerp(48,50,b),{blur:10,foc:lerp(5.7,7.3,b)});SHK=hit(t,47.0,.03);}],
// 13 By Friday, the line outside Mister Shaggy's door went all the way around the block. (golden hour)
[50.3,(t,d,u)=>{EVU=ez(k(t,50.3,53.6));LINE.forEach((g,i)=>{const pp=pop(t,50.35+i*.09,.22);if(pp<=0)return;g.scale.setScalar(Math.max(.01,pp));g.visible=true;g.position.set(g.p[0],GY(g.p[0],g.p[1]),g.p[1]);g.rotation.y=Math.atan2(camera.position.x-g.p[0],camera.position.z-g.p[1]);});
  ph(SHAG,t,4.0,39.9,[[50,'cheer',{eyes:'happy',smile:1,mouth:.6,mouthS:'D',turn:-.2}]]);ph(STR2,t,2.6,40.6,[[50,'hips',{eyes:'happy',smile:1}]]);
  ROUTE.visible=true;ROUTE.geometry.setDrawRange(0,Math.floor(ROUTE.n*ez(k(t,50.4,54.2))/6)*6);
  const a=ez(u);CAM(mixA([-1.5,7,46],[-3,14,16],a),mixA([4,0,34],[7.5,0,28.5],a),50,{blur:3,foc:lerp(13,17,a)});}],
// 14 And Mister Neat sat in his shiny empty shop, staring at the perfect hair he couldn't even cut himself.
[55.31,(t,d,u)=>{EVE=1;ph(NEAT,t,NEATSIT[0],NEATSIT[1],[[55,'hold',{sit:1,eyes:'sad',brow:'sad',smile:-.6,turn:.3,look:[1,-1],hL:[140,660]}],[58.4,'hold',{sit:1,eyes:'sad',brow:'sad',smile:-.8,tears:.6,turn:.3,look:[1,-1],hL:[140,660]}]],{y:.42,fwd:.42});
  NEAT.g.updateMatrixWorld(true);const h=phand(NEAT,'L');MIR.visible=true;MIR.position.copy(h).add(V3([0,.2,0]));MIR.lookAt(camera.position);MIR.rotateY(1.1);MIR.scale.setScalar(.9);
  const a=ez(u);NS.lt.intensity=9*(1-k(t,59.0,59.15)*.85);const tq=k(t,55.4,59.8);TW.position.set(lerp(-3.2,-2.4,tq),.34+Math.abs(Math.sin(tq*14))*.12,lerp(34.4,41.8,tq));TW.rotation.set(tq*-24,0,0);CAM(mixA([-1.6,2.0,38.6],[-3.4,1.7,38.0],a),[-6.5,1.2,37.8],44,{blur:13});}],
// 15 So be honest. Which chair would you have picked? (pan from Neat's empty chair to Shaggy's busy one)
[61.33,(t,d,u)=>{EVE=1;ph(NEAT,t,NEATSIT[0],NEATSIT[1],[[61,'down',{sit:1,eyes:'sad',brow:'sad',smile:-.4,turn:.3,look:[1,0]}]],{y:.42,fwd:.42});
  ph(STR2,t,SHCH[0],SHCH[1],[[61,'down',{sit:1,eyes:'happy',smile:1,turn:-.2}]],{y:.42,fwd:.42});ph(SHAG,t,7.05,37.3,[[61,'wave',{eyes:'happy',smile:1,mouth:.5,mouthS:'D',turn:-.3}]]);
  BIRD.visible=true;BIRD.position.copy(headTop(SHAG,40));BIRD.lookAt(camera.position.x,BIRD.position.y,camera.position.z);LINE.slice(0,6).forEach((g,i)=>{g.visible=true;g.position.set(3.3,GY(3.3,40.6+i*1.05),40.6+i*1.05);g.rotation.y=Math.atan2(camera.position.x-3.3,camera.position.z-g.position.z);});
  const a=ez(k(t,62.35,63.05)),yaw=lerp(PI,0,a),r=2.6;const c=[lerp(-.6,.6,a),1.45,37.4];CAM(c,[c[0]+Math.cos(yaw)*5,1.2,c[2]-Math.sin(yaw)*5],46,{blur:12,foc:6.1});}],
];
const FIN=65.6,SUBC=[[25.05,'none']],CUTS=[...SH.map(s=>s[0]).slice(1),...SUBC.map(c=>c[0])].sort((a,b)=>a-b);
// ===== captions: short phrases (yellow on the words that matter)
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/purpose|two barbers|perfect|worst|can't|back|Snip|best|Friday|block|empty|chair/;
const ui=document.getElementById('ui');const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:70%;font-size:84px;-webkit-text-stroke:13px #15100c;';ui.appendChild(capEl);
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;capEl.style.top=CAPY(t)+'%';capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const CAPY=t=>70;
const SPD=document.createElement('div');SPD.style.cssText='position:absolute;inset:0;pointer-events:none;display:none;';ui.insertBefore(SPD,ui.firstChild);let SPW=null;
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('ONLY 2 BARBERS',50,15,92,10.7,11.9,1);label('BY FRIDAY',50,15,100,50.4,54.9,1);
const PROPS=[SCI,SCI2,MIR,BIRD];
// no one stands inside anything or anyone: boxes (x0,x1,z0,z1) and posts, pushed out after staging
const OBS=[[-9.95,-6.05,22.9,28.1],[-9.95,-6.05,46.6,51.8],[-10.4,-6.2,55.1,59.9],[6.05,9.95,22.8,28],[6.05,9.95,47,52.2],[6.2,10.4,55.6,60.4],[-10.4,-6.8,14.6,19.4],[6.8,10.4,14.1,18.9],
 [-4.45,-3.86,36.4,41.2],[3.86,4.45,33.8,38.6],[-8.9,-6.5,34.05,34.55],[6.5,8.9,40.45,40.95],[-10.1,-4.4,41.0,41.3],[-10.1,-4.4,33.7,34.0],[4.4,10.1,41.0,41.3],[4.4,10.1,33.7,34.0],[-10.3,-9.9,33.6,41.4],[9.9,10.3,33.6,41.4]];
const POST=[[-4.25,30.5,.3],[4.25,30.5,.3],[-4.25,44.5,.3],[4.25,44.5,.3],[-4.3,32.2,.45],[4.3,43,.45],[-6.5,40.0,.5],[-6.5,37.8,.5],[6.4,36.2,.5],...TOWNTREE.map(m=>[m.position.x,m.position.z,1.0])];
function unclip(){const ps=[...MAIN,...EX].filter(P=>P.g.visible&&!P._fix);const r=.27;
 for(let it=0;it<4;it++){for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const A=ps[i].g.position,B=ps[j].g.position,dx=B.x-A.x,dz=B.z-A.z,d=Math.hypot(dx,dz);if(d<.6&&d>1e-4){const m=(.6-d)/2;A.x-=dx/d*m;A.z-=dz/d*m;B.x+=dx/d*m;B.z+=dz/d*m;}}
  for(const P of ps){const p=P.g.position;for(const[x0,x1,z0,z1]of OBS){if(p.x>x0-r&&p.x<x1+r&&p.z>z0-r&&p.z<z1+r){const o=[p.x-(x0-r),(x1+r)-p.x,p.z-(z0-r),(z1+r)-p.z],m=Math.min(...o);if(m===o[0])p.x=x0-r;else if(m===o[1])p.x=x1+r;else if(m===o[2])p.z=z0-r;else p.z=z1+r;}}
   for(const[x,z,rr]of POST){const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz),mn=rr+r;if(d<mn&&d>1e-4){p.x=x+dx/d*mn;p.z=z+dz/d*mn;}}}}
 for(const P of ps){P.g.rotation.y=Math.atan2(camera.position.x-P.g.position.x,camera.position.z-P.g.position.z);}}
function update(t){
  for(const P of[...MAIN,...EX])P.g.visible=false;LINE.forEach(g=>g.visible=false);PROPS.forEach(p=>{p.visible=false;p.scale.setScalar(1);p.rotation.set(0,0,0);});for(const a of[DST,STAR,TUFT,FTH])a.forEach(s=>s.visible=false);CONF.forEach(m=>m.visible=false);RAYS.forEach(r=>r.visible=false);TW.visible=false;LINE.forEach(g=>g.scale.setScalar(1));PIN.forEach(g=>g.visible=false);ROUTE.visible=false;NS.lt.intensity=9;
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=i+1<SH.length?SH[i+1][0]:FIN;EVE=0;SHK=0;EVU=-1;DIM=0;
  SH[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();PROPS.forEach(p=>{p.visible=false;p.scale.setScalar(1);p.rotation.set(0,0,0);});for(const s of[DST,STAR,TUFT,FTH])s.forEach(q=>q.visible=false);CONF.forEach(m=>m.visible=false);RAYS.forEach(r=>r.visible=false);TW.visible=false;SH[i][1](t,t-a,cl((t-a)/(b-a)));
  {// energy: every shot keeps pushing in, and extra angle cuts on key words
   let sb=null,nx=null;for(const c of SUBC)if(t>=c[0]&&t>=a&&c[0]>=a)sb=c;const L=V3(LK),P=camera.position.clone(),v=P.clone().sub(L);
   const segA=sb?sb[0]:a,nxt=[...CUTS,FIN].find(c=>c>segA)||b,uu=cl((t-segA)/(nxt-segA));v.multiplyScalar(1-.08*ez(uu));if(i!==7&&i!==10&&i!==11&&v.length()<2.7)v.setLength(2.7);
   if(sb&&sb[1]!=='none'){if(sb[1]==='in'){v.multiplyScalar(.62);camera.fov*=.9;}else{v.applyAxisAngle(V3([0,1,0]),sb[1]==='L'?.42:-.42);v.y*=.85;}}
   camera.position.copy(L).add(v);camera.lookAt(L);PU.F.value=v.length();camera.updateProjectionMatrix();}
  unclip();
  NS.pt.offset.y=-t*.45;SS.pt.offset.y=-t*.12;
  if(EVU>=0){moodMix('day','eve',EVU);EVE=EVU>.5?1:0;}else mood(EVE?'eve':'day');scene.fog.far=420;
  if(DIM>0){sun.intensity*=1-.8*DIM;hemi.intensity*=1-.75*DIM;}SPOT.intensity=DIM*60;if(DIM>0&&SPW){const v=SPW.clone().project(camera),x=(v.x*.5+.5)*100,y=(-v.y*.5+.5)*100;SPD.style.display='block';SPD.style.background=`radial-gradient(ellipse 36% 26% at ${x}% ${y}%, rgba(0,0,0,0) 55%, rgba(0,0,0,${.82*DIM}) 100%)`;}else SPD.style.display='none';
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK;camera.position.y+=Math.cos(t*83)*SHK;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){const z=j%3===2;if(z)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();world();TILES.forEach(T=>T.g.visible=true);
  const d=new THREE.Vector3();camera.getWorldDirection(d);const tx=camera.position.x+d.x*10,tz=camera.position.z+d.z*10;const sd=EVU>=0?mixA([-24,34,22],[30,11,-16],EVU):EVE?[30,11,-16]:[-24,34,22];const big=camera.position.y>6?60:24;const sc=sun.shadow.camera;if(sc.right!==big){sc.left=-big;sc.right=big;sc.top=big;sc.bottom=-big;sc.far=big>30?300:130;sc.updateProjectionMatrix();}const mq=big>30?2.5:1;sun.position.set(tx+sd[0]*mq,sd[1]*mq,tz+sd[2]*mq);sun.target.position.set(tx,0,tz);
  caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[7.94,'sparkle'],[9.47,'thud'],[17.42,'thud'],[22.73,'sparkle'],[29.55,'thud'],[36.0,'ding'],[39.7,'thud'],[40.56,'pop'],[41.09,'pop'],[41.62,'pop'],[47.0,'ding'],[47.05,'sparkle']];
window.PURE=1;window.SHAG=SHAG;window.NEAT=NEAT;window.STR=STR;
window.STAT=()=>renderer.info.render;window.ready=true;
