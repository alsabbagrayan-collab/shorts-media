// ---------- Woerden: walled town east of the canal, varied gabled houses, snowy roofs, church tower
// self-contained: the world block keeps its helpers private, so the town makes its own textures/materials (own seed, restored after)
{const s0=seed;seed=1673;
const sp=(x,w,h,n,cols,r0,r1,a0,a1)=>{for(let i=0;i<n;i++){x.fillStyle=cols[Math.floor(rnd()*cols.length)];x.globalAlpha=a0+rnd()*(a1-a0);x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(r0,r1),R(r0,r1)*.7,rnd()*3,0,7);x.fill();}x.globalAlpha=1;};
const rp=(t,a,b)=>{const c=t.clone();c.wrapS=c.wrapT=THREE.RepeatWrapping;c.repeat.set(a,b);c.needsUpdate=true;return c;};
const hg=(c1,c2,frame)=>(x,w,h)=>{x.fillStyle=frame||'#f4f1e8';x.fillRect(0,0,w,h);const m=6;x.fillStyle=c1;x.fillRect(m,m,w-2*m,h-2*m);x.fillStyle=c2;x.beginPath();x.moveTo(m,m);x.lineTo(w-m,m);x.lineTo(w/2,h/2);x.closePath();x.fill();x.beginPath();x.moveTo(m,h-m);x.lineTo(w-m,h-m);x.lineTo(w/2,h/2);x.closePath();x.fill();x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=3;x.strokeRect(m,m,w-2*m,h-2*m);};
const TXW={
 brick:ctex(512,512,(x,w,h)=>{x.fillStyle='#e8d8c2';x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let q=-1;q<9;q++){const v=R(.84,1.08);x.fillStyle=`rgb(${206*v},${96*v},${56*v})`;x.fillRect(q*64+(r%2)*32+2,r*32+2,60,27);}},[1,1]),
 pan:ctex(256,256,(x,w,h)=>{x.fillStyle='#7a2e14';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=0;q<8;q++){const v=R(.88,1.1),g=x.createLinearGradient(q*32,0,q*32+32,0);g.addColorStop(0,`rgb(${170*v},${62*v},${30*v})`);g.addColorStop(.45,`rgb(${236*v},${118*v},${58*v})`);g.addColorStop(1,`rgb(${150*v},${52*v},${26*v})`);x.fillStyle=g;x.beginPath();x.roundRect(q*32+1,r*32,30,30,[0,0,12,12]);x.fill();}},[1,1]),
 slate:ctex(256,256,(x,w,h)=>{x.fillStyle='#3e4856';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=-1;q<9;q++){const v=R(.85,1.15);x.fillStyle=`rgb(${84*v},${96*v},${116*v})`;x.beginPath();x.roundRect(q*32+(r%2)*16+1,r*32,30,30,[0,0,9,9]);x.fill();}},[1,1]),
 stone:ctex(256,256,(x,w,h)=>{x.fillStyle='#d8ccb6';x.fillRect(0,0,w,h);for(let a=0;a<4;a++)for(let b=0;b<4;b++){const v=R(.92,1.06);x.fillStyle=`rgb(${226*v},${215*v},${194*v})`;x.fillRect(a*64+2,b*64+2,60,60);}sp(x,w,h,200,['#9a8c76','#f2ead8'],1,3,.2,.5);},[1,1]),
 win:ctex(128,160,(x,w,h)=>{x.fillStyle='#fbf8f0';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#9cc6e6');g.addColorStop(.5,'#3e6088');g.addColorStop(1,'#2a3e5a');x.fillStyle=g;x.fillRect(12,12,104,136);x.fillStyle='#fbf8f0';x.fillRect(59,8,10,144);for(const y of[54,100])x.fillRect(8,y,112,7);x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(16,16);x.lineTo(46,16);x.lineTo(16,60);x.fill();}),
 shutG:ctex(64,128,hg('#2b7a48','#f4f1e8')),shutR:ctex(64,128,hg('#c8302a','#f4f1e8')),doorR:ctex(128,200,hg('#c8302a','#f4f1e8','#f4f1e8')),doorG:ctex(128,200,hg('#2b7a48','#f4f1e8','#f4f1e8')),
 arch:ctex(64,128,(x,w,h)=>{x.fillStyle='#e8dcc4';x.fillRect(0,0,w,h);x.fillStyle='#2a2a34';x.beginPath();x.moveTo(8,h-4);x.lineTo(8,28);x.arc(32,28,24,PI,0);x.lineTo(56,h-4);x.fill();x.fillStyle='#4a5a74';x.fillRect(30,24,4,h-28);}),
};
const prism=(w,h,L)=>new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w,0),new THREE.Vector2(0,h),new THREE.Vector2(w,0)]),{depth:L,bevelEnabled:false}).translate(0,0,-L/2);
const MW={brick:LM(0xffffff,{map:rp(TXW.brick,3,1.6)}),brick2:LM(0xf0c8b0,{map:rp(TXW.brick,2,1.6)}),white:GL(0xf8f4ea,.4,.02),slate:GL(0xffffff,.35,.15,{map:rp(TXW.slate,.3,.3)}),win:LM(0xffffff,{map:TXW.win}),shutG:LM(0xffffff,{map:TXW.shutG}),doorG:LM(0xffffff,{map:TXW.doorG}),stone:LM(0xffffff,{map:TXW.stone}),arch:LM(0xffffff,{map:TXW.arch}),gold:GL(0xffc83a,.2,.9)};
const WU={fr:{value:0}};
 const b=new Bld(),Y=1.7;
 let ts=90127;const tr=()=>(ts=(ts*16807)%2147483647)/2147483647,T=(a,c)=>a+(c-a)*tr(),pick=a=>a[Math.floor(tr()*a.length)];
 // snow on upward-facing surfaces only, driven by the shared frost uniform
 const snowTop=m=>{m.onBeforeCompile=s=>{s.uniforms.uFR=WU.fr;
  s.vertexShader='varying vec3 vNw;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvNw=normalize(mat3(modelMatrix)*objectNormal);');
  s.fragmentShader='uniform float uFR;varying vec3 vNw;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float sn=uFR*smoothstep(.22,.5,vNw.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),sn);}');};return m;};
 const litT=ctex(128,160,(x,w,h)=>{x.fillStyle='#fbf8f0';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff2b0');g.addColorStop(.55,'#ffc65a');g.addColorStop(1,'#f39a3a');x.fillStyle=g;x.fillRect(12,12,104,136);x.fillStyle='#fbf8f0';x.fillRect(59,8,10,144);for(const y of[54,100])x.fillRect(8,y,112,7);});
 const brk=(c,a=2,v=1.6)=>LM(c,{map:rp(TXW.brick,a,v)}),pl=c=>GL(c,.55,.02);
 const M={lit:new THREE.MeshBasicMaterial({map:litT}),lamp:new THREE.MeshBasicMaterial({color:0xffd27a}),
  pan:snowTop(LM(0xd8907c,{map:rp(TXW.pan,.32,.32)})),slate:snowTop(GL(0xdde4f0,.4,.12,{map:rp(TXW.slate,.3,.3)})),
  wall:brk(0x9c6455,2.2,1.3),wallT:brk(0x9c6455,4,2.2),cap:snowTop(LM(0xf0e8da,{map:TXW.stone})),base:LM(0x9c9282,{map:TXW.stone}),
  dark:LM(0x24222c),shutR:LM(0xffffff,{map:TXW.shutR}),doorR:LM(0xffffff,{map:TXW.doorR}),flag:GL(0xff7a1a,.45,.02),pole:GL(0x3a3330,.4,.3),
  fir:snowTop(GL(0x2f7d4f,.55,.02)),trunk:LM(0x6b4a30),clock:GL(0xfbf8f0,.3,.02)};
 const BRK=[brk(0xffffff),brk(0x8c5e50),brk(0xc8766c),brk(0xe6a07e)],PLA=[pl(0xf4e6c6),pl(0xf8f4ea),pl(0xa9d3b2),pl(0xa6c8e6),pl(0xf2d282),pl(0xf2b8a0)];
 // pitched roof as two thick slabs + white ridge cap; alongX: ridge runs along x
 const roof=(cx,cy,cz,half,rh,L,alongX,mat)=>{const a=Math.atan2(rh,half),Ls=Math.hypot(half,rh)+.12;
  for(const s of[-1,1]){if(alongX)b.box(L,.24,Ls,mat,[cx,cy+rh/2+.1,cz+s*half/2],[s*a,0,0]);else b.box(Ls,.24,L,mat,[cx+s*half/2,cy+rh/2+.1,cz],[0,0,-s*a]);}
  b.box(alongX?L+.05:.36,.22,alongX?.36:L+.05,MW.white,[cx,cy+rh+.2,cz]);};
 const win=(xf,y,z,sh)=>{b.box(.12,1.3,.86,tr()<.3?M.lit:MW.win,[xf-.04,y,z]);b.box(.3,.1,1.06,MW.white,[xf-.1,y-.7,z]);b.box(.22,.14,1.0,MW.white,[xf-.08,y+.72,z]);
  if(sh)for(const s of[-1,1])b.box(.08,1.3,.4,sh,[xf-.07,y,z+s*.66]);};
 const door=(xf,z,dm)=>{b.box(.14,2.1,1.05,dm,[xf-.05,Y+1.05,z]);b.box(.24,.16,1.35,MW.white,[xf-.09,Y+2.2,z]);b.box(.5,.2,1.4,M.base,[xf-.25,Y+.1,z]);};
 const chim=(cx,cz,surf,top,mat)=>{b.box(.7,top-surf+.4,.7,mat,[cx,(top+surf-.4)/2,cz]);b.box(.95,.16,.95,M.cap,[cx,top+.08,cz]);};
 const fronts=(x,zc,w,h,two)=>{const fl=Math.max(1,Math.floor(h/2.7)),cols=two?[-1.35,1.35]:(w>6.2?[-1.8,0,1.8]:[-1.4,1.4]),sh=two?(tr()<.5?MW.shutG:M.shutR):null,dz=pick(cols);
  for(let f=0;f<fl;f++)for(const c of cols){if(f==0&&c==dz)continue;win(x,Y+1.6+f*2.7,zc+c,sh);}door(x,zc+dz,tr()<.6?MW.doorG:M.doorR);
  b.box(.4,.2,w+.12,MW.white,[x-.06,Y+h,zc]);b.box(.6,.5,w+.1,M.base,[x+.2,Y+.25,zc]);};
 // A: stepped gable  B: neck gable  (front gable faces -x / the canal)   C: eaves to the front with a dormer
 let lastF=null;const house=(x,zc,w,d,h,type)=>{let fac;do fac=tr()<(type=='C'?.35:.6)?pick(BRK):pick(PLA);while(fac===lastF);lastF=fac;const rm=tr()<.68?M.pan:M.slate;
  b.box(d,h,w,fac,[x+d/2,Y+h/2,zc]);fronts(x,zc,w,h,PLA.includes(fac)&&tr()<.6);
  if(type=='C'){const half=d/2+.35,rh=d*.5;roof(x+d/2,Y+h,zc,half,rh,w+.3,false,rm);
   for(const s of[-1,1])b.a(prism(d/2,rh*(d/2)/half,.3),fac,[x+d/2,Y+h,zc+s*(w/2-.15)]);
   b.box(.3,.3,w+.35,MW.white,[x-.32,Y+h-.02,zc]);
   const u=half*.45,hs=Y+h+rh*(1-u/half),xc=x+d/2-u;b.box(1.5,2,1.7,fac,[xc,hs+.1,zc]);b.box(.1,1,.8,tr()<.4?M.lit:MW.win,[xc-.77,hs+.45,zc]);
   roof(xc,hs+1.1,zc,1.05,.75,1.7,true,rm);b.a(prism(.85,.75*.85/1.05,.2),fac,[xc-.65,hs+1.1,zc],[0,PI/2,0]);
   chim(x+d*.62,zc+(tr()<.5?-1:1)*w*.3,Y+h+rh*.3,Y+h+rh+.9,pick(BRK));return;}
  const rh=w*.82,half=w/2+.18;roof(x+d/2,Y+h,zc,half,rh,d+.1,true,rm);b.a(prism(w/2,rh,.3),fac,[x+d-.15,Y+h,zc],[0,PI/2,0]);
  if(type=='A'){const n=4;for(let i=0;i<n;i++){const ww=w*(1-(i+.5)/n)+.25;b.box(.36,rh/n,ww,fac,[x-.04,Y+h+rh/n*(i+.5),zc]);b.box(.5,.13,ww+.12,MW.white,[x-.08,Y+h+rh/n*(i+1),zc]);}
   b.sph(.22,MW.white,[x-.08,Y+h+rh+.3,zc]);b.box(.1,.9,.62,tr()<.35?M.lit:MW.win,[x-.24,Y+h+rh*.36,zc]);}
  else{b.a(prism(w/2,rh,.3),fac,[x+.1,Y+h,zc],[0,PI/2,0]);const nw=w*.44;b.box(.4,rh+.5,nw,fac,[x-.02,Y+h+(rh+.5)/2,zc]);
   b.a(prism(nw/2+.18,.7,.5),MW.white,[x-.04,Y+h+rh+.5,zc],[0,PI/2,0]);for(const s of[-1,1]){b.cyl(.42,.42,.46,MW.white,[x-.04,Y+h+.75,zc+s*(nw/2+.42)],[0,0,PI/2],14);b.box(.46,.14,.5,MW.white,[x-.04,Y+h+1.24,zc+s*(nw/2+.22)]);}
   b.box(.1,1,.66,tr()<.35?M.lit:MW.win,[x-.24,Y+h+rh*.5,zc]);}
  const o=w*.24*(tr()<.5?-1:1);chim(x+d*.72,zc+o,Y+h+rh*(1-Math.abs(o)/half),Y+h+rh+.7,pick(BRK));};
 for(const X of[40,53,67])for(let z=262;z<340;){const ty=pick(['A','A','B','C','C']),w=ty=='C'?T(6.5,8.5):T(5,6.8);
  if(!(X>45&&Math.abs(z+w/2-300)<13)&&!(Math.abs(z+w/2-300)<w/2+3.8))house(X+T(-.4,.4),z+w/2,w,T(8,10),T(6.5,9.5)+(X-40)*.05,ty);z+=w+.05;}
 // church: tower west end + nave (tower unchanged, snowy nave roof)
 const tx=57,tz=300;b.box(8,30,8,MW.brick,[tx,Y+15,tz]);for(const y of[8,15,22,29])b.box(8.3,.45,8.3,MW.stone,[tx,Y+y,tz]);
 for(const[dx,dz,ry]of[[-4.06,0,-PI/2],[4.06,0,PI/2],[0,-4.06,PI],[0,4.06,0]])for(const s of[-1.4,1.4]){const c=Math.cos(ry),n=Math.sin(ry);b.box(1.1,3.2,.12,MW.arch,[tx+dx+s*c,Y+25.4,tz+dz-s*n],[0,ry,0]);b.box(1.1,2.6,.12,MW.arch,[tx+dx+s*c,Y+17.4,tz+dz-s*n],[0,ry,0]);}
 b.cyl(3.2,3.7,5,MW.brick,[tx,Y+32.5,tz],[0,PI/8,0],8);b.cyl(3.85,3.85,.4,MW.stone,[tx,Y+30.2,tz],[0,PI/8,0],8);b.a(new THREE.ConeGeometry(3.4,15,8),MW.slate,[tx,Y+42.5,tz],[0,PI/8,0]);b.sph(.55,MW.gold,[tx,Y+50.4,tz]);b.cyl(.06,.06,2,MW.gold,[tx,Y+51.5,tz],null,6);b.a(new THREE.ConeGeometry(.35,1.1,6),MW.gold,[tx+.2,Y+52.4,tz],[0,0,-PI/2]);
 b.box(22,13,12,MW.brick2,[tx+15,Y+6.5,tz]);roof(tx+15,Y+13,tz,6.4,8,22.4,true,M.slate);for(const ex of[tx+4.15,tx+25.85])b.a(prism(6,7.5,.3),MW.brick2,[ex,Y+13,tz],[0,PI/2,0]);for(let i=0;i<5;i++)for(const s of[-1,1])b.box(1.6,6,.12,MW.arch,[tx+7+i*4,Y+6.5,tz+s*6.04],[0,s>0?0:PI,0]);
 // town wall: dark brick panels, stone plinth + cap, merlons, buttresses and arrow slits on the outer face
 const flag=(x,y,z,s=1)=>{b.cyl(.06,.06,2.2*s,M.pole,[x,y+1.1*s,z],null,6);b.sph(.12,MW.gold,[x,y+2.25*s,z]);b.box(.06,.7*s,.62*s,M.flag,[x,y+1.75*s,z-.34*s],[0,.18,0]);b.box(.06,.62*s,.6*s,M.flag,[x+.12*s,y+1.77*s,z-.92*s],[0,-.25,.04]);};
 const wall=(x0,z0,x1,z1,on)=>{const ax=Math.abs(x1-x0)>Math.abs(z1-z0),L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/4.2)),sl=L/n,P=u=>[lerp(x0,x1,u),lerp(z0,z1,u)];
  for(let i=0;i<n;i++){const[x,z]=P((i+.5)/n);b.box(ax?sl:1.1,4.2,ax?1.1:sl,M.wall,[x,Y+2.1,z]);b.box(ax?.18:.08,1.1,ax?.08:.18,M.dark,[x+on[0]*.6,Y+2.7,z+on[1]*.6]);
   if(i>0){const[bx,bz]=P(i/n);b.box(.9,3.6,.9,M.wall,[bx+on[0]*.5,Y+1.8,bz+on[1]*.5]);b.box(1,.22,1,M.cap,[bx+on[0]*.5,Y+3.7,bz+on[1]*.5]);}}
  b.box(ax?L:1.4,.8,ax?1.4:L,M.base,[(x0+x1)/2,Y+.4,(z0+z1)/2]);b.box(ax?L:1.5,.28,ax?1.5:L,M.cap,[(x0+x1)/2,Y+4.34,(z0+z1)/2]);
  const m=Math.floor(L/1.5);for(let i=0;i<m;i++){const[x,z]=P((i+.5)/m);b.box(.75,.8,.75,M.wall,[x,Y+4.88,z]);b.box(.85,.14,.85,M.cap,[x,Y+5.34,z]);}};
 wall(37,255,37,296.5,[-1,0]);wall(37,303.5,37,345,[-1,0]);wall(37,255,92,255,[0,-1]);wall(37,345,92,345,[0,1]);
 for(const z of[255,345,277,323]){b.cyl(2.4,2.6,7,M.wallT,[37,Y+3.5,z],null,16);b.cyl(2.75,2.75,.36,M.cap,[37,Y+7,z],null,16);b.cyl(2.7,2.85,.7,M.base,[37,Y+.35,z],null,16);
  for(const a of[PI,PI*.75,PI*1.25])b.box(.12,1.1,.2,M.dark,[37+Math.cos(a)*2.48,Y+4,z-Math.sin(a)*2.48],[0,a,0]);
  b.a(new THREE.ConeGeometry(3.05,3.8,16),M.pan,[37,Y+9.1,z]);b.sph(.2,MW.gold,[37,Y+11.05,z]);if(z==277||z==323)flag(37,Y+11,z,.9);}
 // gatehouse with stone arch, quoins, clock, lanterns and a flag
 const gx=34.5;b.box(6,10,7,M.wallT,[37.5,Y+5,300]);b.box(6.3,.9,7.3,M.base,[37.5,Y+.45,300]);b.box(6.4,.36,7.4,M.cap,[37.5,Y+10.05,300]);
 for(let i=0;i<10;i++)for(const s of[-1,1])b.box(.16,.5,i%2?1:.6,M.cap,[gx-.06,Y+.95+i*.95,300+s*(3.5-(i%2?.5:.3))]);
 b.box(.1,3.1,2.6,M.dark,[gx-.03,Y+1.55,300]);b.cyl(1.3,1.3,.1,M.dark,[gx-.03,Y+3.1,300],[0,0,PI/2],24);
 b.a(new THREE.TorusGeometry(1.5,.24,8,20,PI),M.cap,[gx-.06,Y+3.1,300],[0,-PI/2,0]);for(const s of[-1,1])b.box(.4,3.1,.48,M.cap,[gx-.06,Y+1.55,300+s*1.5]);b.box(.45,.6,.5,M.cap,[gx-.1,Y+4.6,300]);
 b.cyl(.85,.85,.12,M.clock,[gx-.05,Y+7.5,300],[0,0,PI/2],24);b.a(new THREE.TorusGeometry(.88,.09,8,24),MW.gold,[gx-.08,Y+7.5,300],[0,PI/2,0]);b.box(.06,.62,.1,M.dark,[gx-.14,Y+7.75,300]);b.box(.06,.1,.5,M.dark,[gx-.14,Y+7.5,300+.22]);
 for(const s of[-1,1]){const lz=300+s*2.4;b.box(.12,1.2,.9,MW.win,[gx-.03,Y+7.5,300+s*2.1]);b.box(.28,.1,1.05,MW.white,[gx-.1,Y+6.85,300+s*2.1]);
  b.box(.7,.08,.08,M.pole,[gx-.3,Y+4,lz]);b.box(.46,.08,.46,M.pole,[gx-.62,Y+3.22,lz]);b.box(.36,.5,.36,M.lamp,[gx-.62,Y+3.5,lz]);b.box(.46,.08,.46,M.pole,[gx-.62,Y+3.78,lz]);b.a(new THREE.ConeGeometry(.36,.3,4),M.pole,[gx-.62,Y+3.96,lz],[0,PI/4,0]);}
 b.a(new THREE.ConeGeometry(5.3,5.2,4),M.slate,[37.5,Y+12.8,300],[0,PI/4,0]);b.sph(.22,MW.gold,[37.5,Y+15.45,300]);flag(37.5,Y+15.4,300,1.1);
 // a few snowy firs inside the walls, peeking over the parapet by the gate
 for(const[x,z,s]of[[41.6,291.5,1.1],[41.2,308.6,1],[44.5,287.5,.85],[43.8,312.5,.9],[89,258.5,1],[88.5,341.5,1.05]]){b.cyl(.18*s,.24*s,1.4*s,M.trunk,[x,Y+.7*s,z],null,8);
  for(let k=0;k<3;k++)b.a(new THREE.ConeGeometry((1.9-k*.5)*s,(2.4-k*.3)*s,10),M.fir,[x,Y+(2.1+k*1.25)*s,z]);}
 const frost=()=>{WU.fr.value=(typeof W_GROUPS!=='undefined'&&W_GROUPS.flowers&&!W_GROUPS.flowers.visible)?1:0;};
 b.done(scene,INK1,[M.lamp]).traverse(m=>{if(!m.isMesh)return;m.onBeforeRender=frost;if(m.material.type!=='MeshBasicMaterial')m.castShadow=m.receiveShadow=true;});
seed=s0;}
