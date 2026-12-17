// ===================== STAR PROPS LIBRARY (work/sets/props.js) =====================
// Big glossy hand-built "star props" in the train style (GL paint + brass, ink outlines, moving parts). Real scale (1 = 1 m),
// origin on the ground / waterline under the middle, facing +z.  API:
//   prop(name,o) -> Group g:  g.tick(t) animates parts | g.go(dist) moves the model along +z (wheels/legs/cranks turn to match;
//   balloon + rocket: go = altitude) | g.len metres | g.info {title,len,desc,opts}
//   common options: col (main paint), col2 (trim/second colour), scale, smoke:true/false, lights:true/false
const PROPS={};
function defProp(name,info,build){PROPS[name]={name,info,build};return PROPS[name];}
function prop(name,o={}){const P=PROPS[name];if(!P)throw new Error('no prop '+name);const s0=seed;seed=hashS('prop_'+name+(o.seed||''));
 const g=new THREE.Group(),m=P.build(o)||new THREE.Group();g.add(m);seed=s0;
 g.len=(m.len||P.info.len)*(o.scale||1);g.info={name,...P.info};g.model=m;g.d=0;if(o.scale)g.scale.setScalar(o.scale);
 g.tick=t=>{m.tk&&m.tk(t,g.d);return g;};
 g.go=d=>{g.d=d;if(m.lift)m.position.y=d;else m.position.z=d;for(const w of m.W||[])w.rotation.x=d/w.r;m.gofn&&m.gofn(d);return g;};
 return g;}
// ---------- shared materials + helpers ----------
const PM={black:GL(0x1b1d22,.3,.35),iron:GL(0x3a3d44,.45,.5),brass:GL(0xf0b429,.18,.85),copper:GL(0xd8743a,.2,.8),red:GL(0xc0221a,.3),steel:GL(0xc8ced6,.25,.8),
 chrome:GL(0xeef2f6,.1,.95),rubber:GL(0x232327,.62,0),gold:LM(0xf2c84b),lamp:new THREE.MeshBasicMaterial({color:0xfff2c0}),lampR:new THREE.MeshBasicMaterial({color:0xff4a3a}),
 lit:new THREE.MeshBasicMaterial({color:0xffd27a}),glass:GL(0x2a4058,.06,.4,{envMapIntensity:1.3}),glassT:GL(0xbfe2f2,.05,.3,{transparent:true,opacity:.35,envMapIntensity:1.4}),
 wood:LM(0xffffff,{map:TX.wood}),woodL:LM(0xe8c090,{map:TX.wood}),woodD:GL(0x6a3a1e,.45,.05),leather:GL(0x7a3a1e,.42,.05),cream:GL(0xf4ead2,.3,.05),white:GL(0xf8f6f0,.3,.05),
 coal:LM(0x18181b),dark:LM(0x2b2724),rope:LM(0x8a6a40),wire:LM(0x2a2624),canvas:LM(0xf4ecda,{side:THREE.DoubleSide}),
 fire:new THREE.MeshBasicMaterial({color:0xff8a28,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),
 fire2:new THREE.MeshBasicMaterial({color:0xfff0b0,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})};
const PTX={wick:ctex(256,256,(x,w,h)=>{x.fillStyle='#b07a3a';x.fillRect(0,0,w,h);for(let j=0;j<16;j++)for(let i=0;i<16;i++){const v=R(.85,1.1);x.fillStyle=`rgb(${214*v|0},${160*v|0},${92*v|0})`;x.beginPath();x.ellipse(i*16+(j%2)*8,j*16+8,7,6,0,0,7);x.fill();}x.strokeStyle='rgba(70,40,15,.5)';for(let i=0;i<16;i++){x.beginPath();x.moveTo(i*16+4,0);x.lineTo(i*16+4,h);x.stroke();}}),
 board:ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){const v=R(.9,1);x.fillStyle=`rgb(${255*v|0},${250*v|0},${240*v|0})`;x.fillRect(i*32+1,0,30,h);x.fillStyle='rgba(60,40,20,.35)';x.fillRect(i*32,0,2,h);}})};
const PNO=[PM.glassT,PM.fire,PM.fire2,PM.rope,PM.wire,PM.canvas,PM.lamp,PM.lampR,PM.lit];
const PPC={};const pPaint=(c,r=.24,mt=.15,o)=>{const kk=c+'_'+r+'_'+mt+(o?JSON.stringify(o):'');return PPC[kk]||(PPC[kk]=GL(c,r,mt,o||{}));};
const pDone=(b,par,no=[])=>b.done(par,INK1,[...PNO,...no]);
const _pUp=new THREE.Vector3(0,1,0);
function pRod(b,a,c,r,mat,r2=r,seg=10){const A=new THREE.Vector3(...a),Cc=new THREE.Vector3(...c),d=Cc.clone().sub(A),L=d.length();if(L<1e-4)return;const e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(_pUp,d.normalize()));
 b.a(new THREE.CylinderGeometry(r2,r,L,seg),mat,[(A.x+Cc.x)/2,(A.y+Cc.y)/2,(A.z+Cc.z)/2],[e.x,e.y,e.z]);}
// arc band in the y-z plane (angle 0 = +z, PI/2 = up), w wide along x — fenders, paddle boxes
function pArc(b,r0,r1,a0,a1,w,mat,p){const s=new THREE.Shape();s.absarc(0,0,r1,a0,a1,false);s.absarc(0,0,r0,a1,a0,true);const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:28});g.translate(0,0,-w/2);g.rotateY(-PI/2);b.a(g,mat,p);}
// curved roof slab: eave line at p (y), crown R(1-cos half) higher, len along z
function pRoof(b,Rr,half,len,mat,p){const s=new THREE.Shape();s.absarc(0,-Rr*Math.cos(half),Rr,PI/2-half,PI/2+half,false);s.closePath();b.a(new THREE.ExtrudeGeometry(s,{depth:len,bevelEnabled:false,curveSegments:16}).translate(0,0,-len/2),mat,p);}
// half cylinder lying along z (rounded top), r radius, flatten = height scale
function pDome(b,r,len,mat,p,flat=1){b.a(new THREE.CylinderGeometry(r,r,len,22,1,false,-PI/2,PI),mat,p,[-PI/2,0,0],[1,1,flat]);}
// wheel (axis x). o:{col,sp,w,tyre,s(+1/-1 side),sw,hub,cap,disc,cw,tread,rim}
const PWC={};
function pWG(r,o={}){const key=r+'|'+Object.entries(o).map(([kk,v])=>kk+':'+(v&&v.isMaterial?v.uuid:v)).join(',');if(PWC[key])return PWC[key];
 const s=o.s||1,w=o.w||.12,ty=o.tyre||0,col=o.col||PM.red,sp=o.sp||12,sw=o.sw||.06,b=new Bld(),e=s*w/2;let rr;
 if(ty){b.tor(r-ty,ty,PM.rubber,[0,0,0],[0,PI/2,0]);rr=r-ty*1.9;b.tor(rr,Math.max(.008,Math.min(.04,ty*.45)),o.rim||col,[0,0,0],[0,PI/2,0]);}
 else{b.cyl(r,r,w,PM.iron,[0,0,0],[0,0,PI/2],36,true);b.tor(r-.03,.05,PM.steel,[e,0,0],[0,PI/2,0]);rr=r-.12;b.tor(rr,.045,col,[e-.02*s,0,0],[0,PI/2,0]);}
 const hr=o.hub??Math.max(.05,r*.17);
 if(o.disc){b.cyl(rr,rr,w*.7,col,[0,0,0],[0,0,PI/2],30);for(let i=0;i<8;i++){const a=i/8*2*PI;b.sph(Math.max(.018,r*.045),PM.chrome,[e*.7,Math.cos(a)*rr*.55,Math.sin(a)*rr*.55]);}b.sph(rr*.33,o.cap||PM.chrome,[e*.55,0,0],[.55,1,1]);}
 else{for(let i=0;i<sp;i++){const a=i/sp*2*PI,L=rr-hr*.6;b.box(sw*.8,L,sw,col,[e*.4,Math.cos(a)*(hr*.6+L/2),Math.sin(a)*(hr*.6+L/2)],[a,0,0]);}
  b.cyl(hr,hr,w+.04,col,[0,0,0],[0,0,PI/2],18);b.cyl(hr*.5,hr*.5,w+.12,o.cap||PM.brass,[0,0,0],[0,0,PI/2],14);}
 if(o.cw)b.box(.08,r*.38,r*.3,col,[e,-r*.62,0]);
 if(o.tread){const n=o.tread;for(let i=0;i<n;i++){const a=i/n*2*PI;b.box(w*.75,.08,.13,PM.rubber,[(i%2?.18:-.18)*w,Math.cos(a)*(r-.02),Math.sin(a)*(r-.02)],[a,i%2?.55:-.55,0]);}}
 return PWC[key]=b.geos();}
function pW(par,geos,p,r,Wl){const g=G(par,p);for(const[ge,mt]of geos){add(g,ge,mt);g.add(new THREE.Mesh(ge,INK1));}g.r=r;Wl&&Wl.push(g);return g;}
const pFlameG=new THREE.ConeGeometry(.5,1,16,1,true).translate(0,.5,0);
function pFlame(par,p,r,len,dir=1){const g=G(par,p),a=new THREE.Mesh(pFlameG,PM.fire),c=new THREE.Mesh(pFlameG,PM.fire2);a.scale.set(r*2,len,r*2);c.scale.set(r*1.1,len*.6,r*1.1);g.add(a,c);if(dir<0)g.rotation.x=PI;
 g.fl=(t,on=1)=>{const f=on*(.85+.12*Math.sin(t*37)+.08*Math.sin(t*23.7));g.scale.set(1,Math.max(.001,f),1);g.visible=on>.02;};return g;}
function pSailG(wt,wb,h,belly,nx=10,ny=8){const g=new THREE.PlaneGeometry(1,1,nx,ny),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i)+.5,s=1-v;p.setXYZ(i,u*lerp(wb,wt,v),-s*h,belly*(1-4*u*u)*(Math.sin(PI*s*.9)+.12));}g.computeVertexNormals();return g;}
function pTriG(a,b,c,bu=[0,0,0]){const m=[(a[0]+b[0]+c[0])/3+bu[0],(a[1]+b[1]+c[1])/3+bu[1],(a[2]+b[2]+c[2])/3+bu[2]];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...m,...b,...c,...m,...c,...a,...m],3));g.computeVertexNormals();return g;}
const pMesh=(par,geo,mat,p=[0,0,0])=>{const me=new THREE.Mesh(geo,mat);me.position.set(...p);me.castShadow=true;me.receiveShadow=true;par.add(me);return me;};
const pPuffs=(par,n,c1=0xfaf4ee,c2=0xe2dcd6)=>{const L=[];for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTx,color:i%2?c1:c2,transparent:true,depthWrite:false}));par.add(s);L.push(s);}return L;};
const hullBands=(rows,w=512)=>ctex(w,256,(x)=>{for(const[y0,y1,c,f]of rows){x.fillStyle=c;x.fillRect(0,y0,w,y1-y0);if(f)f(x,y0,y1);}});
// ---------- 1. steam locomotive + tender (the train-film engine) ----------
defProp('steamloco',{title:'Steam locomotive + tender',len:11.9,desc:'Glossy 4-4-0 with brass boiler bands, red spoked wheels with coupling rods, copper-capped chimney, brass dome, cab with lamps, coal tender; chimney smoke and drain steam.',opts:'col col2 smoke lights'},o=>{
 const m=G(null),k=G(m,[0,-.46,1.74]),C=PM,main=pPaint(o.col??0x1f6e3c),band=o.col2!=null?pPaint(o.col2,.2,.6):C.gold,b=new Bld(),W=[];
 const bx=(rt,rb,h,mt,y,z,seg=32)=>b.cyl(rt,rb,h,mt,[0,y,z],[PI/2,0,0],seg);
 b.box(1.5,.4,7.2,C.black,[0,1.15,0]);b.box(2.5,.1,7.3,C.black,[0,1.5,0]);for(const s of[-1,1])b.box(.04,.1,7.3,band,[s*1.26,1.5,0]);
 bx(.78,.78,4.4,main,2.4,.6);for(const z of[-1.2,-.2,.9,1.9])bx(.8,.8,.1,C.brass,2.4,z);bx(.83,.83,1.0,C.black,2.4,3.2);bx(.86,.86,.08,C.brass,2.4,2.7);
 bx(.68,.74,.14,C.iron,2.4,3.75);bx(.1,.1,.14,C.steel,2.4,3.86);b.box(.62,.05,.05,C.steel,[0,2.4,3.92],[0,0,.6]);for(let i=0;i<14;i++){const a=i/14*2*PI;b.sph(.03,C.steel,[Math.cos(a)*.76,2.4+Math.sin(a)*.76,3.71]);}
 b.lat([[.34,0],[.26,.12],[.23,.75],[.3,.8],[.36,.86],[.36,.98],[.28,1.02]],C.black,[0,3.15,3.2]);b.lat([[.24,.72],[.31,.78],[.38,.86],[.38,1.0],[.29,1.05]],C.copper,[0,3.16,3.2]);
 b.lat([[.42,0],[.36,.1],[.34,.4],[.3,.58],[.18,.72],[0,.76]],C.brass,[0,3.1,1.1]);b.lat([[.3,0],[.22,.12],[.16,.5],[.2,.62],[.12,.66]],C.brass,[0,3.12,-.7]);b.cyl(.03,.03,.5,C.brass,[.3,3.4,-1.5]);b.sph(.06,C.brass,[.3,3.68,-1.5]);
 for(const s of[-1,1]){pRod(b,[s*.84,2.78,-1.15],[s*.84,2.78,3.0],.025,C.brass);for(const z of[-1,.8,2.8])pRod(b,[s*.8,2.7,z],[s*.84,2.78,z],.02,C.brass);}
 b.box(1.75,1.6,1.0,main,[0,2.35,-1.75]);b.cyl(.88,.88,1.0,main,[0,2.75,-1.75],[PI/2,0,0]);
 for(const s of[-1,1]){b.box(.08,1.05,1.7,main,[s*1.2,2.07,-2.95]);b.box(.1,.06,1.7,C.brass,[s*1.2,2.62,-2.95]);b.box(.1,1.2,.12,main,[s*1.2,3.1,-2.15]);b.box(.1,1.2,.1,main,[s*1.2,3.1,-3.75]);b.box(.02,.7,1.2,band,[s*1.25,2.05,-2.95]);b.box(.02,.6,1.1,main,[s*1.262,2.05,-2.95]);}
 b.box(2.4,1.2,.08,main,[0,3.1,-2.15]);for(const s of[-.7,.7]){b.cyl(.28,.28,.1,C.brass,[s,3.15,-2.1],[PI/2,0,0]);b.cyl(.22,.22,.12,C.glass,[s,3.15,-2.1],[PI/2,0,0]);}
 b.a(new THREE.CylinderGeometry(2.6,2.6,1.95,24,1,false,-.5,1.0),C.black,[0,1.35,-2.95],[PI/2,PI,0]);b.a(new THREE.BoxGeometry(2.6,.1,1.95),C.black,[0,3.72,-2.95]);b.box(2.3,.1,1.8,C.wood,[0,1.55,-2.95]);b.box(1.5,1.5,.1,C.copper,[0,2.4,-2.3]);
 for(const s of[-1,1])for(const z of[-1.0,1.1]){b.a(new THREE.CylinderGeometry(.96,.96,.3,24,1,false,0,PI),main,[s*.98,1.45,z],[0,0,PI/2]);b.a(new THREE.TorusGeometry(.93,.045,6,24,PI),C.brass,[s*1.14,1.45,z],[0,PI/2,0]);}
 b.box(2.6,.5,.16,C.red,[0,1.2,3.7]);for(const s of[-1,1]){b.cyl(.1,.14,.4,C.black,[s*.85,1.2,3.95],[PI/2,0,0]);b.cyl(.27,.27,.08,C.steel,[s*.85,1.2,4.18],[PI/2,0,0],26);b.box(.28,.36,.26,C.brass,[s*.95,1.75,3.6]);b.cyl(.13,.13,.06,C.lamp,[s*.95,1.75,3.75],[PI/2,0,0]);b.box(.1,.5,.1,C.iron,[s*.72,.75,3.75]);
  b.cyl(.34,.34,1.1,main,[s*1.1,1.0,2.6],[PI/2,0,0]);b.cyl(.36,.36,.1,C.brass,[s*1.1,1.0,3.16],[PI/2,0,0]);b.cyl(.36,.36,.1,C.brass,[s*1.1,1.0,2.05],[PI/2,0,0]);}
 pDone(b,k);
 const WB=s=>pWG(.86,{col:C.red,sp:14,w:.13,s,cw:1}),WS=s=>pWG(.46,{col:C.red,sp:9,w:.13,s});
 for(const[x,z]of[[-.82,-1],[.82,-1],[-.82,1.1],[.82,1.1]])pW(k,WB(Math.sign(x)),[x,1.32,z],.86,W);
 for(const[x,z]of[[-.8,2.6],[.8,2.6],[-.8,-2.7],[.8,-2.7],[-.8,-4.9],[.8,-4.9],[-.8,-7.1],[.8,-7.1]])pW(k,WS(Math.sign(x)),[x,.92,z],.46,W);
 const rods=[-1,1].map(s=>{const q=new Bld();q.box(.08,.14,2.4,C.steel,[0,0,0]);for(const z of[-1.05,1.05])q.cyl(.13,.13,.12,C.steel,[0,0,z],[0,0,PI/2]);const r=pDone(q,k);r.s=s;return r;});
 const tb=new Bld();tb.box(2.4,1.25,3.4,main,[0,2.1,-6]);tb.box(2.5,.1,3.5,band,[0,2.75,-6]);tb.box(2.2,.3,3.6,C.black,[0,1.3,-6]);for(const s of[-1,1]){tb.box(.02,.85,2.8,band,[s*1.21,2.1,-6]);tb.box(.02,.75,2.7,main,[s*1.222,2.1,-6]);tb.box(.12,.4,3.3,C.iron,[s*.98,1.0,-6]);}
 for(let i=0;i<60;i++)tb.a(new THREE.IcosahedronGeometry(R(.12,.26),0),C.coal,[R(-.95,.95),2.8+R(0,.28),-6+R(-1.4,1.4)],[R(0,6),R(0,6),0]);
 tb.box(2.6,.4,.14,C.red,[0,1.2,-7.72]);for(const s of[-1,1]){tb.cyl(.1,.13,.3,C.black,[s*.85,1.2,-7.9],[PI/2,0,0]);tb.cyl(.24,.24,.07,C.steel,[s*.85,1.2,-8.06],[PI/2,0,0],24);pRod(tb,[s*1.24,1.6,-4.4],[s*1.24,2.6,-4.4],.03,C.brass);}
 pDone(tb,k,[C.coal]);
 m.gofn=d=>{const a=d/.86;for(const r of rods){const ph=a+(r.s<0?PI/2:0);r.position.set(r.s*1.02,1.32-.4*Math.cos(ph),.05-.4*Math.sin(ph));}};m.gofn(0);
 const SM=o.smoke!==false?pPuffs(m,18):[],DR=o.smoke!==false?pPuffs(m,10,0xffffff,0xf4f4f8):[];
 const GLs=o.lights?[-1,1].map(s=>glow(m,[s*.95,1.29,5.55],0xffe7a0,1.4,.85)):[];
 m.W=W;m.tk=(t)=>{SM.forEach((s,i)=>{const a=fr(t*.16+i/SM.length);s.position.set(Math.sin(i*2.3)*a*1.4+a*.8,3.8+a*7,4.95-a*6);const q=.7+a*4;s.scale.set(q,q,1);s.material.opacity=.8*Math.sin(Math.min(1,a*5)*PI/2)*(1-a);});
  DR.forEach((s,i)=>{const a=fr(t*.55+i/DR.length),sd=i%2?1:-1;s.position.set(sd*(1.3+a*1.8),.5+a*.7,4.4+a*.6);const q=.35+a*1.6;s.scale.set(q,q,1);s.material.opacity=.5*(1-a);});GLs.forEach((g,i)=>g.material.opacity=.75+.1*Math.sin(t*7+i));};
 return m;});
// ---------- 1b. railway coaches (count) ----------
defProp('coach',{title:'Railway coach(es)',len:12.6,desc:'Teak-style coach: glossy lower panels with gold lining, cream window band, glossy windows, curved roof with vents, bogies with red spoked wheels, buffers. count = number coupled.',opts:'col col2 count lights'},o=>{
 const n=Math.max(1,o.count|0||1),m=G(null),W=[],C=PM,main=pPaint(o.col??0xc8542a),up=pPaint(o.col2??0xf3e3bf,.3,.05),roofM=GL(0xd6cebe,.45,.1),SP=12.6,win=o.lights?C.lit:C.glass;
 for(let i=0;i<n;i++){const c=G(m,[0,0,(n-1)*SP/2-i*SP]),b=new Bld();
  b.box(2.0,.32,11.4,C.black,[0,1.02,0]);for(const s of[-1,1]){b.box(.06,.06,6,C.iron,[s*.75,.66,0]);for(const z of[-3,3])pRod(b,[s*.75,.66,z],[s*.75,.86,z+(z>0?1:-1)],.03,C.iron);}
  b.box(2.7,1.15,11.6,main,[0,1.775,0]);b.box(2.7,.95,11.6,up,[0,2.825,0]);b.box(2.82,.1,11.72,C.black,[0,3.35,0]);pRoof(b,3.4,.42,11.8,roofM,[0,3.4,0]);
  for(const s of[-1,1]){for(let j=0;j<9;j++){const z=-5+j*1.25;b.box(.03,.7,.86,C.gold,[s*1.36,2.85,z]);b.box(.04,.6,.76,win,[s*1.37,2.85,z]);}
   for(let j=0;j<5;j++){const z=-4.6+j*2.3;b.box(.02,.8,1.9,C.gold,[s*1.357,1.75,z]);b.box(.02,.7,1.8,main,[s*1.365,1.75,z]);}
   b.box(.03,.05,11.6,C.gold,[s*1.36,2.36,0]);b.box(.3,.05,10.4,C.black,[s*1.45,1.0,0]);for(const z of[-3.4,0,3.4])b.sph(.045,C.brass,[s*1.39,2.1,z]);}
  for(const e of[-1,1]){b.box(2.6,.3,.16,C.red,[0,1.1,e*5.82]);for(const s of[-.85,.85]){b.cyl(.09,.12,.36,C.iron,[s,1.1,e*6.0],[PI/2,0,0],10);b.cyl(.21,.21,.06,C.steel,[s,1.1,e*6.2],[PI/2,0,0],18);}
   b.box(.7,1.7,.04,C.black,[0,2.2,e*5.81]);b.box(.5,.55,.05,win,[0,2.8,e*5.82]);for(const s of[-1,1])pRod(b,[s*1.22,1.4,e*5.84],[s*1.22,3.0,e*5.84],.025,C.brass);}
  for(let j=-2;j<=2;j++)b.cyl(.1,.14,.16,C.black,[0,3.76,j*2.2],null,10);
  for(const z of[-4.2,4.2]){b.box(1.9,.22,2.4,C.black,[0,.8,z]);for(const s of[-1,1]){b.box(.12,.32,2.5,C.iron,[s*1.0,.6,z]);for(const dz of[-.8,.8])b.box(.18,.2,.24,C.iron,[s*1.0,.46,z+dz]);b.cyl(.08,.08,.28,C.brass,[s*1.0,.86,z]);}
   for(const dz of[-.8,.8])for(const s of[-1,1])pW(c,pWG(.46,{col:C.red,sp:9,w:.13,s}),[s*.8,.46,z+dz],.46,W);}
  pDone(b,c);}
 m.W=W;m.len=n*SP-.6;return m;});
// ---------- 2. 1920s open tourer ----------
defProp('vintagecar',{title:'1920s open tourer',len:5.0,desc:'Long glossy bonnet with louvres, brass radiator and big brass headlamps, black swooping wings and running boards, tufted leather seats, brass windscreen, folded hood, spare wheel, wire wheels with cream spokes, bulb horn.',opts:'col col2 lights'},o=>{
 const m=G(null),k=G(m,[0,0,.12]),W=[],b=new Bld(),C=PM,blk=C.black,main=pPaint(o.col??0xc4262e),wc=pPaint(o.col2??0xf0dcae,.3,.1);
 for(const s of[-1,1])b.box(.08,.14,4.0,blk,[s*.45,.56,.15]);
 for(const s of[-1,1]){pArc(b,.47,.53,.1,2.55,.3,blk,[s*.74,.42,1.45]);pArc(b,.47,.53,.45,2.95,.3,blk,[s*.74,.42,-1.55]);b.box(.3,.05,2.2,blk,[s*.8,.6,-.05]);b.box(.26,.02,2.1,C.rubber,[s*.8,.635,-.05]);
  for(let i=0;i<7;i++)b.box(.02,.2,.05,C.dark,[s*.432,1.0,.75+i*.12]);b.box(.05,.04,2.4,C.chrome,[s*.81,1.22,-.82]);b.box(.12,.05,2.0,C.leather,[s*.76,1.43,-.95]);b.box(.02,.42,.02,C.dark,[s*.805,1.0,-.15]);b.sph(.035,C.chrome,[s*.82,1.15,-.3]);
  pRod(b,[s*.45,.5,1.0],[s*.45,.5,1.9],.04,C.steel);b.box(.08,.06,.9,C.steel,[s*.45,.48,-1.55]);}
 b.box(.25,.2,.45,blk,[.8,.73,-.5]);
 b.box(.86,.48,1.42,main,[0,1.0,1.26]);pDome(b,.43,1.42,main,[0,1.24,1.26],.35);b.box(.04,.03,1.42,C.chrome,[0,1.395,1.26]);
 b.box(.92,.9,.16,C.brass,[0,1.08,2.03]);b.box(.74,.72,.04,C.dark,[0,1.06,2.11]);for(let i=0;i<9;i++)b.box(.025,.7,.03,C.brass,[-.32+i*.08,1.06,2.13]);b.cyl(.06,.07,.1,C.brass,[0,1.58,2.03]);b.sph(.07,C.chrome,[0,1.68,2.03]);
 b.box(.7,.25,.1,blk,[0,.62,2.0]);b.box(1.3,.08,.08,blk,[0,.42,1.45]);b.box(1.2,.08,.08,blk,[0,.42,-1.55]);
 for(const s of[-1,1]){const x=s*.62;b.lat([[.001,0],[.12,.03],[.17,.12],[.18,.24]],C.brass,[x,1.22,1.98],[PI/2,0,0]);b.cyl(.165,.165,.02,C.lamp,[x,1.22,2.21],[PI/2,0,0]);b.tor(.175,.02,C.chrome,[x,1.22,2.22]);pRod(b,[x,.96,2.0],[x,1.06,2.02],.03,C.brass);b.box(.06,.08,.06,C.brass,[s*.6,.48,-2.28]);b.box(.1,.1,.06,C.lampR,[s*.6,.6,-2.3]);}
 pRod(b,[-.62,.96,2.0],[.62,.96,2.0],.025,C.brass);b.box(1.7,.09,.09,C.chrome,[0,.5,2.32]);for(const s of[-1,1])b.box(.05,.05,.3,blk,[s*.45,.5,2.18]);
 b.box(1.5,.5,.4,main,[0,1.1,.36]);b.box(1.6,.5,2.4,main,[0,1.0,-.82]);for(const s of[-1,1])b.box(.08,.16,2.0,main,[s*.76,1.33,-.95]);b.a(new THREE.CylinderGeometry(.8,.8,.66,24),main,[0,1.08,-2.02],null,[1,1,.45]);
 b.box(1.3,.2,.5,C.leather,[0,1.28,-.45]);b.box(1.3,.5,.14,C.leather,[0,1.6,-.76],[-.15,0,0]);b.cyl(.09,.09,1.3,C.leather,[0,1.86,-.8],[0,0,PI/2]);
 b.box(1.3,.2,.5,C.leather,[0,1.32,-1.35]);b.box(1.3,.55,.14,C.leather,[0,1.66,-1.74],[-.12,0,0]);b.cyl(.09,.09,1.3,C.leather,[0,1.94,-1.78],[0,0,PI/2]);
 for(let i=0;i<5;i++)for(let j=0;j<2;j++){b.sph(.025,C.dark,[-.5+i*.25,1.5+j*.2,-.68]);b.sph(.025,C.dark,[-.5+i*.25,1.56+j*.2,-1.66]);}
 for(const s of[-1,1])pRod(b,[s*.65,1.35,.55],[s*.65,1.94,.5],.025,C.brass);b.box(1.32,.04,.04,C.brass,[0,1.93,.5]);b.box(1.32,.04,.04,C.brass,[0,1.42,.55]);b.box(1.26,.48,.015,C.glassT,[0,1.67,.525],[-.09,0,0]);
 pRod(b,[.32,1.2,.32],[.32,1.6,-.02],.03,blk);b.tor(.19,.025,blk,[.32,1.62,-.04],[-2.27,0,0]);b.sph(.04,C.brass,[.32,1.62,-.04]);for(let i=0;i<3;i++){const a=i/3*2*PI;pRod(b,[.32,1.62,-.04],[.32+Math.cos(a)*.17,1.62+Math.sin(a)*.17*.65,-.04+Math.sin(a)*.17*.76],.012,blk);}
 b.cyl(.17,.17,1.5,LM(0x2c2a2a),[0,1.52,-2.12],[0,0,PI/2]);for(const x of[-.5,.5])b.tor(.18,.02,C.leather,[x,1.52,-2.12],[0,PI/2,0]);
 pRod(b,[.55,1.3,.57],[.66,1.36,.2],.015,C.brass);b.cyl(.02,.09,.32,C.brass,[.55,1.3,.74],[PI/2,0,0]);b.sph(.06,C.rubber,[.67,1.36,.17]);
 pRod(b,[0,.85,-2.3],[0,.85,-2.48],.05,blk);pDone(b,k);
 for(const s of[-1,1])for(const z of[1.45,-1.55])pW(k,pWG(.42,{col:wc,sp:16,tyre:.075,w:.1,s,sw:.035,hub:.08,cap:C.brass}),[s*.72,.42,z],.42,W);
 const sp=pW(k,pWG(.42,{col:wc,sp:16,tyre:.075,w:.1,s:-1,sw:.035,hub:.08,cap:C.brass}),[0,.86,-2.55],.42);sp.rotation.y=PI/2;
 const GLs=o.lights?[-1,1].map(s=>glow(k,[s*.62,1.22,2.35],0xffe7a0,1.2,.85)):[];
 m.W=W;m.tk=t=>{GLs.forEach((g,i)=>g.material.opacity=.75+.08*Math.sin(t*7+i));};return m;});
// ---------- 3. 1940s cargo truck ----------
defProp('truck',{title:'1940s cargo truck',len:6.7,desc:'Rounded cab with split windscreen, long bonnet with chrome grille and louvres, big round wings with headlamps, running boards, stake-side wooden bed with canvas tilt on bows (o.open: crates and barrels instead), dual rear wheels with red hubs, exhaust puffs.',opts:'col col2 open smoke lights'},o=>{
 const m=G(null),k=G(m,[0,0,.1]),W=[],b=new Bld(),C=PM,blk=C.black,main=pPaint(o.col??0x27804a),hub=pPaint(o.col2??0xc0221a,.3,.1),cv=LM(o.open?0xd8caa0:0xdccca2);
 for(const s of[-1,1])b.box(.12,.22,6.0,blk,[s*.52,.72,-.1]);
 b.box(1.0,.62,1.5,main,[0,1.3,2.25]);pDome(b,.5,1.5,main,[0,1.61,2.25],.45);for(const s of[-1,1])for(let i=0;i<5;i++)b.box(.02,.32,.06,C.chrome,[s*.505,1.3,1.8+i*.18]);
 b.box(.9,.86,.1,C.chrome,[0,1.32,3.02]);b.box(.76,.72,.06,C.dark,[0,1.32,3.06]);for(let i=0;i<9;i++)b.box(.03,.7,.05,C.chrome,[-.32+i*.08,1.32,3.09]);b.sph(.06,C.chrome,[0,1.86,3.0]);
 for(const s of[-1,1]){const x=s*.88;pArc(b,.58,.7,0,2.62,.44,main,[x,.5,2.05]);b.box(.42,.06,1.0,main,[s*.72,1.18,2.3]);b.box(.4,.5,.12,main,[x,.95,1.42]);
  b.lat([[.001,0],[.1,.03],[.15,.12],[.16,.22]],C.chrome,[s*.86,1.36,2.35],[PI/2,0,0]);b.cyl(.145,.145,.02,C.lamp,[s*.86,1.36,2.57],[PI/2,0,0]);pRod(b,[s*.86,1.2,2.4],[s*.86,1.27,2.4],.03,C.chrome);
  b.box(.42,.05,1.0,blk,[s*.97,.62,.92]);b.box(.02,.75,.02,C.dark,[s*.98,1.4,1.5]);b.sph(.035,C.chrome,[s*.99,1.5,.6]);pRod(b,[s*.98,1.9,1.5],[s*1.25,2.0,1.62],.02,C.chrome);b.box(.04,.22,.14,C.chrome,[s*1.27,2.05,1.62]);
  b.box(.62,.05,1.4,blk,[s*.95,1.08,-1.75]);b.box(.12,.12,.06,C.lampR,[s*.95,1.0,-3.42]);}
 b.box(2.1,.16,.14,C.chrome,[0,.62,3.16]);
 b.box(1.95,.78,1.3,main,[0,1.33,.95]);for(const s of[-1,1]){b.box(.08,.62,.08,main,[s*.94,2.03,1.56]);b.box(.06,.62,.3,main,[s*.95,2.03,.5]);b.box(.04,.48,.68,C.glass,[s*.96,2.03,1.05]);}
 b.box(1.95,.62,.1,main,[0,2.03,.35]);b.box(2.0,.1,1.4,main,[0,2.38,.95]);pDome(b,1.0,1.4,main,[0,2.43,.95],.14);b.box(1.75,.55,.04,C.glass,[0,2.03,1.57],[-.12,0,0]);b.box(.05,.6,.06,main,[0,2.03,1.58],[-.12,0,0]);b.box(1.5,.1,.15,main,[0,1.72,1.55]);
 b.box(.7,.4,.06,C.glass,[0,2.05,.31]);pRod(b,[.7,.55,-.2],[.7,.5,-3.3],.05,C.iron);
 b.box(2.3,.14,3.7,C.woodL,[0,1.2,-1.55]);for(const s of[-1,1]){for(const y of[1.42,1.66,1.9])b.box(.07,.17,3.7,C.woodL,[s*1.13,y,-1.55]);for(let i=0;i<6;i++)b.box(.09,.85,.09,blk,[s*1.17,1.62,-3.3+i*.68]);}
 for(const z of[.25,-3.37])for(const y of[1.42,1.66,1.9])b.box(2.3,.17,.07,C.woodL,[0,y,z]);for(const s of[-1,1])b.box(.06,.06,.06,C.iron,[s*.9,1.66,-3.42]);
 if(!o.open){b.a(new THREE.CylinderGeometry(1.17,1.17,3.7,26,1,false,-PI/2,PI),cv,[0,2.0,-1.55],[-PI/2,0,0]);b.a(new THREE.CylinderGeometry(1.02,1.02,.02,20,1,false,-PI/2,PI),C.dark,[0,2.0,-3.41],[-PI/2,0,0]);
  b.cyl(.09,.09,2.2,cv,[0,3.05,-3.38],[0,0,PI/2]);for(let i=0;i<5;i++)b.a(new THREE.TorusGeometry(1.18,.035,6,26,PI),C.dark,[0,2.0,-3.2+i*.82]);for(const s of[-1,1])for(let i=0;i<6;i++)b.box(.04,.14,.04,C.rope,[s*1.18,2.0,-3.2+i*.66]);}
 else{for(const[x,z,w]of[[-.5,-.6,.8],[.45,-.9,.7],[-.3,-2.3,.9],[.5,-2.4,.6]]){b.box(w,w*.8,w,C.wood,[x,1.27+w*.4,z]);b.box(w+.02,.06,w+.02,C.dark,[x,1.27+w*.4,z]);}for(const z of[-1.6,-3.0])b.cyl(.3,.3,.8,C.woodD,[.55,1.67,z]);b.sph(.35,LM(0xd8c8a0),[-.5,1.6,-1.55],[1,.6,1.3]);}
 pDone(b,k);
 const wg=s=>pWG(.5,{col:hub,disc:1,tyre:.14,w:.28,s});for(const s of[-1,1]){pW(k,wg(s),[s*.88,.5,2.05],.5,W);pW(k,wg(s),[s*.8,.5,-1.75],.5,W);pW(k,wg(s),[s*1.07,.5,-1.75],.5,W);}
 const sm=o.smoke!==false?smoke(k,[.7,.5,-3.4],{n:8,c:0xcfcfd4,op:.32,size:.45,rise:.22,drift:[.1,-.5],speed:1.6}):null;
 const GLs=o.lights?[-1,1].map(s=>glow(k,[s*.86,1.36,2.7],0xffe7a0,1.1,.85)):[];
 m.W=W;m.tk=t=>{sm&&sm(t);GLs.forEach(g=>g.material.opacity=.8);};return m;});
// ---------- 4. 1950s rounded city bus ----------
defProp('bus',{title:'1950s city bus',len:10.2,desc:'Rounded two-tone body (glossy red skirt, cream upper with a moulded seam), chrome strips, raked split windscreen, glazed doors, round chrome headlamps and grille, lit blank destination panel, chrome hubcaps.',opts:'col col2 lights'},o=>{
 const m=G(null),W=[],b=new Bld(),C=PM,lo=pPaint(o.col??0xc8282e),hi=pPaint(o.col2??0xf3e6c6,.28,.05),z0=-4.9,z1=4.9,y0=.42,ym=1.72,y1=3.0,ZF=3.2,ZR=-2.8,AR=.64,win=o.lights?C.lit:C.glass;
 const ex=(sh,mt)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:2.3,bevelEnabled:true,bevelThickness:.1,bevelSize:.1,bevelSegments:3,curveSegments:14});g.translate(0,0,-1.15);g.rotateY(-PI/2);b.a(g,mt);};
 const Lo=new THREE.Shape();Lo.moveTo(z0+.3,y0);Lo.lineTo(ZR-AR,y0);Lo.absarc(ZR,.52,AR,PI,0,true);Lo.lineTo(ZF-AR,y0);Lo.absarc(ZF,.52,AR,PI,0,true);Lo.lineTo(z1-.3,y0);Lo.quadraticCurveTo(z1,y0,z1,y0+.3);Lo.lineTo(z1,ym);Lo.lineTo(z0,ym);Lo.lineTo(z0,y0+.3);Lo.quadraticCurveTo(z0,y0,z0+.3,y0);ex(Lo,lo);
 const U=new THREE.Shape();U.moveTo(z0,ym);U.lineTo(z1,ym);U.lineTo(z1-.35,y1-.4);U.quadraticCurveTo(z1-.5,y1,z1-1.25,y1);U.lineTo(z0+1.1,y1);U.quadraticCurveTo(z0,y1,z0,y1-1.1);U.lineTo(z0,ym);ex(U,hi);
 for(const s of[-1,1]){for(const z of[-4.1,-2.96,-1.82,-.68,.46,1.6,2.74,3.88]){if(s>0&&z===1.6)continue;b.box(.03,.7,.95,C.chrome,[s*1.255,2.38,z]);b.box(.04,.6,.85,win,[s*1.265,2.38,z]);}
  b.box(.03,.06,9.8,C.chrome,[s*1.27,ym,0]);b.box(.03,.04,9.6,C.chrome,[s*1.27,.75,0]);pRod(b,[s*1.2,2.2,4.6],[s*1.45,2.25,4.9],.02,C.chrome);b.box(.05,.3,.18,C.chrome,[s*1.47,2.15,4.9]);
  b.box(.22,.12,.05,C.lampR,[s*.9,.85,-5.02]);b.box(.12,.08,.08,LM(0xffb030),[s*1.0,3.05,4.0]);
  b.tor(.17,.035,C.chrome,[s*.82,.98,5.02]);b.cyl(.15,.15,.04,C.lamp,[s*.82,.98,5.0],[PI/2,0,0]);}
 b.box(.04,1.95,.82,C.chrome,[1.255,1.55,1.85]);b.box(.05,1.85,.36,win,[1.265,1.55,1.65]);b.box(.05,1.85,.36,win,[1.265,1.55,2.05]);b.box(.6,.1,.7,C.black,[1.35,.38,1.85]);
 for(const s of[-1,1]){b.box(1.04,.76,.03,C.chrome,[s*.55,2.3,4.79],[-.38,0,0]);b.box(.96,.68,.04,C.glass,[s*.55,2.3,4.81],[-.38,0,0]);}
 b.box(1.3,.25,.05,C.lamp,[0,2.78,4.6],[-.75,0,0]);b.box(1.45,.34,.03,C.dark,[0,2.78,4.58],[-.75,0,0]);
 b.box(.9,.36,.05,C.dark,[0,.88,5.0]);for(let i=0;i<5;i++)b.box(.9,.03,.04,C.chrome,[0,.74+i*.07,5.03]);b.box(2.4,.06,.03,C.chrome,[0,ym,5.01]);
 b.box(2.5,.16,.14,C.chrome,[0,.5,5.08]);b.box(2.5,.16,.14,C.chrome,[0,.5,-5.08]);b.box(1.5,.5,.04,win,[0,2.35,-5.0]);b.box(1.6,.58,.03,C.chrome,[0,2.35,-4.99]);
 for(const z of[-2.5,0,2.2])b.box(.7,.1,.5,hi,[0,3.12,z]);b.box(2.0,.25,8.6,C.black,[0,.5,0]);pDone(b,m);
 for(const s of[-1,1])for(const z of[ZF,ZR])pW(m,pWG(.5,{col:C.chrome,disc:1,tyre:.14,w:.28,s,cap:C.chrome}),[s*1.0,.5,z],.5,W);
 const GLs=o.lights?[-1,1].map(s=>glow(m,[s*.82,.98,5.15],0xffe7a0,1.2,.85)):[];m.W=W;m.tk=t=>{GLs.forEach(g=>g.material.opacity=.8);};return m;});
// ---------- 5. early electric tram ----------
defProp('tram',{title:'Electric tram',len:9.3,desc:'Open-platform tram: glossy crimson panels with gold lining, cream window pillars and letterboard, clerestory roof with little windows, curved dashes with brass headlamps, brass stanchions, controller and brake wheel, lifeguards, lit blank destination boxes, swaying trolley pole.',opts:'col col2 lights'},o=>{
 const m=G(null),W=[],b=new Bld(),C=PM,blk=C.black,main=pPaint(o.col??0xb3262e),cr=pPaint(o.col2??0xf3e4c2,.3,.05),roofM=GL(0x9a948a,.5,.1),fy=.95,win=o.lights?C.lit:C.glass;
 b.box(1.7,.3,3.4,blk,[0,.62,0]);for(const s of[-1,1]){b.box(.12,.3,3.2,C.iron,[s*.95,.55,0]);for(const z of[-1.2,1.2])b.box(.18,.2,.25,C.iron,[s*.95,.4,z]);b.cyl(.08,.08,.35,C.brass,[s*.95,.85,0]);}
 b.box(2.2,.16,9.2,blk,[0,fy,0]);b.box(2.2,.8,6.2,main,[0,1.43,0]);
 for(const s of[-1,1])for(let i=0;i<4;i++){b.box(.02,.6,1.3,C.gold,[s*1.105,1.43,-2.25+i*1.5]);b.box(.02,.5,1.2,main,[s*1.112,1.43,-2.25+i*1.5]);}
 b.box(2.24,.06,6.25,C.gold,[0,1.86,0]);b.box(2.1,.95,6.1,win,[0,2.36,0]);for(const s of[-1,1])for(let i=0;i<=6;i++)b.box(.1,.95,.16,cr,[s*1.07,2.36,-3.05+i*1.017]);
 for(const e of[-1,1]){b.box(2.2,.95,.1,cr,[0,2.36,e*3.07]);b.box(1.0,.6,.04,win,[0,2.42,e*3.12]);}
 b.box(2.24,.32,6.3,cr,[0,3.0,0]);b.box(2.26,.04,6.3,C.gold,[0,2.85,0]);pRoof(b,3.0,.38,9.4,roofM,[0,3.16,0]);
 b.box(1.1,.32,5.6,cr,[0,3.5,0]);for(const s of[-1,1])for(let i=0;i<8;i++)b.box(.03,.18,.45,win,[s*.56,3.5,-2.45+i*.7]);pRoof(b,2,.3,5.8,roofM,[0,3.66,0]);
 for(const e of[-1,1]){const ry=e<0?PI:0;b.a(new THREE.CylinderGeometry(1.1,1.1,.95,26,1,false,-PI/2,PI),main,[0,1.5,e*3.6],[0,ry,0],[1,1,.85]);b.a(new THREE.CylinderGeometry(1.14,1.14,.08,26,1,false,-PI/2,PI),cr,[0,2.0,e*3.6],[0,ry,0],[1,1,.85]);b.a(new THREE.CylinderGeometry(1.115,1.115,.05,26,1,false,-PI/2,PI),C.gold,[0,1.72,e*3.6],[0,ry,0],[1,1,.85]);
  b.cyl(.14,.14,.14,C.brass,[0,1.62,e*4.55],[PI/2,0,0]);b.cyl(.11,.11,.02,C.lamp,[0,1.62,e*4.63],[PI/2,0,0]);
  for(const s of[-1,1]){pRod(b,[s*.95,2.0,e*3.95],[s*.95,3.16,e*3.95],.035,C.brass);pRod(b,[s*1.08,1.0,e*3.12],[s*1.08,3.0,e*3.12],.035,C.brass);b.box(.5,.08,.5,blk,[s*1.25,.6,e*3.35]);}
  b.box(.3,.9,.25,blk,[.5,1.5,e*3.9]);b.cyl(.03,.03,.25,C.brass,[.5,2.05,e*3.9]);b.tor(.15,.02,C.brass,[-.5,1.95,e*3.9],[PI/2,0,0]);b.cyl(.025,.025,.9,C.brass,[-.5,1.5,e*3.9]);
  b.box(1.6,.06,.5,blk,[0,.25,e*4.35]);b.box(1.6,.3,.04,blk,[0,.5,e*4.55]);b.box(1.1,.3,.12,blk,[0,3.45,e*4.55]);b.box(1.0,.22,.04,C.lamp,[0,3.45,e*4.62]);}
 b.cyl(.2,.25,.2,blk,[0,3.47,-1.0]);pDone(b,m);
 for(const s of[-1,1])for(const z of[-1.2,1.2])pW(m,pWG(.38,{col:C.red,sp:10,w:.12,s}),[s*.72,.38,z],.38,W);
 const pv=G(m,[0,3.55,-1]),q=new Bld();const tip=[0,5.2*Math.sin(.55),-5.2*Math.cos(.55)];pRod(q,[0,0,0],tip,.045,blk);q.tor(.12,.03,C.brass,[0,tip[1]+.06,tip[2]-.06],[0,PI/2,0]);q.box(.08,.12,.25,C.brass,[0,tip[1]-.02,tip[2]+.02]);pRod(q,[0,tip[1]-.1,tip[2]],[0,-1.5,-3.4],.012,C.rope);pDone(q,pv);
 const GLs=o.lights?[-1,1].map(e=>glow(m,[0,1.62,e*4.75],0xffe7a0,1.2,.85)):[];
 m.W=W;m.tk=t=>{pv.rotation.x=.02*Math.sin(t*2.1);pv.rotation.z=.015*Math.sin(t*1.3);GLs.forEach(g=>g.material.opacity=.8);};return m;});
// ---------- 6. bicycle (o.penny: penny-farthing) ----------
defProp('bicycle',{title:'Bicycle / penny-farthing',len:1.75,desc:'Glossy-framed roadster with chrome bars and fork, leather sprung saddle, wicker basket, brass lamp and bell, chain and turning cranks, fenders. o.penny = high-wheel penny-farthing with pedals on the front hub.',opts:'col col2 penny'},o=>{
 const m=G(null),W=[],b=new Bld(),C=PM,fp=pPaint(o.col??0x1d64c8,.22,.3),tr=.019,acc=pPaint(o.col2??0xf2efe6,.3,.1),q=new Bld();let ck,cr;
 if(!o.penny){const BB=[0,.3,-.04],ST=[0,.86,-.22],HT=[0,.84,.36],HB=[0,.66,.41];
  pRod(b,BB,ST,tr,fp);pRod(b,ST,HT,tr,fp);pRod(b,HB,BB,tr*1.15,fp);pRod(b,HB,HT,.026,fp);
  for(const s of[-1,1]){pRod(b,[s*.055,.3,-.04],[s*.055,.34,-.52],.012,fp);pRod(b,[s*.04,.84,-.21],[s*.055,.34,-.52],.011,fp);pRod(b,[s*.05,.63,.42],[s*.05,.34,.53],.014,C.chrome);
   pRod(b,[0,.98,.32],[s*.18,1.0,.3],.012,C.chrome);pRod(b,[s*.18,1.0,.3],[s*.28,.99,.16],.012,C.chrome);b.cyl(.022,.022,.1,C.leather,[s*.29,.99,.12],[PI/2,0,0]);b.cyl(.012,.012,.12,C.chrome,[s*.08,.62,-.24],[0,0,PI/2]);}
  b.box(.12,.04,.05,C.chrome,[0,.64,.42]);pRod(b,HT,[0,.98,.32],.016,C.chrome);pRod(b,ST,[0,.98,-.25],.014,C.chrome);
  b.box(.14,.05,.22,C.leather,[0,1.02,-.2]);b.sph(.09,C.leather,[0,1.02,-.31],[1,.4,.9]);for(const s of[-1,1])b.cyl(.012,.012,.06,C.chrome,[s*.05,.98,-.32]);
  b.box(.32,.2,.26,LM(0xffffff,{map:PTX.wick}),[0,.97,.55]);b.box(.34,.03,.28,C.leather,[0,1.08,.55]);pRod(b,[0,.9,.44],[0,.5,.5],.01,C.chrome);
  b.cyl(.04,.05,.08,C.brass,[0,.82,.45],[PI/2,0,0]);b.cyl(.035,.035,.01,C.lamp,[0,.82,.5],[PI/2,0,0]);b.sph(.025,C.chrome,[.15,1.01,.3]);
  b.tor(.1,.012,C.steel,[.07,.3,-.04],[0,PI/2,0]);pRod(b,[.07,.4,-.04],[.07,.38,-.52],.006,C.wire);pRod(b,[.07,.2,-.04],[.07,.3,-.52],.006,C.wire);b.tor(.045,.01,C.steel,[.07,.34,-.52],[0,PI/2,0]);
  pArc(b,.37,.385,.3,2.4,.06,fp,[0,.34,.53]);pArc(b,.37,.385,.55,2.7,.06,fp,[0,.34,-.52]);pRod(b,[-.05,.3,-.12],[-.16,.0,-.2],.01,C.steel);
  const wg=pWG(.34,{col:C.steel,sp:28,tyre:.022,w:.05,sw:.012,hub:.028,rim:C.chrome,s:1});pW(m,wg,[0,.34,.53],.34,W);pW(m,wg,[0,.34,-.52],.34,W);
  ck=G(m,BB);cr=.34*2.2;for(const s of[-1,1]){pRod(q,[s*.09,0,0],[s*.09,-s*.17,0],.012,C.chrome);q.box(.1,.025,.06,C.rubber,[s*.14,-s*.17,0]);}}
 else{const FA=[0,.72,.42];for(const s of[-1,1]){pRod(b,[s*.065,.72,.42],[s*.05,1.48,.37],.018,C.chrome);pRod(b,[s*.035,.32,-.76],[s*.035,.2,-.8],.012,fp);b.cyl(.025,.025,.12,C.leather,[s*.36,1.6,.33],[PI/2,0,0]);}
  b.box(.16,.1,.08,C.chrome,[0,1.5,.36]);pRod(b,[-.36,1.6,.36],[.36,1.6,.36],.014,C.chrome);pRod(b,[0,1.52,.36],[0,1.6,.36],.02,C.chrome);
  const bz=(u)=>{const a=[0,1.52,.28],c=[0,1.38,-.5],d=[0,.32,-.76];return a.map((v,i)=>(1-u)*(1-u)*v+2*(1-u)*u*c[i]+u*u*d[i]);};for(let i=0;i<10;i++)pRod(b,bz(i/10),bz((i+1)/10),.028,fp,.025);
  b.box(.15,.05,.24,C.leather,[0,1.59,.17]);b.sph(.09,C.leather,[0,1.59,.08],[1,.4,.9]);pRod(b,[0,1.55,.2],[0,1.5,.3],.012,C.chrome);b.box(.1,.025,.05,C.steel,[-.06,.75,-.56]);
  pW(m,pWG(.72,{col:C.steel,sp:40,tyre:.025,w:.07,sw:.012,hub:.05,rim:C.chrome,s:1}),FA,.72,W);pW(m,pWG(.2,{col:C.steel,sp:16,tyre:.02,w:.04,sw:.01,hub:.025,rim:C.chrome,s:1}),[0,.2,-.8],.2,W);
  ck=G(m,FA);cr=.72;for(const s of[-1,1]){pRod(q,[s*.08,0,0],[s*.08,-s*.14,0],.014,acc);q.box(.1,.03,.07,C.rubber,[s*.14,-s*.14,0]);}m.len=1.7;}
 pDone(b,m);pDone(q,ck);m.gofn=d=>{ck.rotation.x=d/cr;};m.W=W;return m;});
// ---------- 7. biplane ----------
defProp('biplane',{title:'Biplane',len:7.2,desc:'Glossy red fabric fuselage, yellow staggered wings with rib tapes and roundels, wooden struts and flying wires, polished cowl with radial cylinders, spinning wooden propeller, leather cockpit coaming, windscreen, sprung undercarriage with disc wheels, tail skid (sits tail-down).',opts:'col col2 spin'},o=>{
 const m=G(null),W=[],C=PM,fu=pPaint(o.col??0xc8282e),wg=pPaint(o.col2??0xf5d24a,.32,.05),st=GL(0x9a6a3a,.4,.05),bl=pPaint(0x1f4fa8),PV=[0,.42,.7],af=G(m,PV),k=G(af,[-PV[0],-PV[1],-PV[2]]),b=new Bld(),FY=1.45;
 b.lat([[.001,-4.7],[.18,-4.5],[.3,-3.6],[.45,-2.2],[.56,-.6],[.6,.6],[.6,1.3],[.57,1.6]],fu,[0,FY,0],[PI/2,0,0],24);
 b.lat([[.56,1.58],[.63,1.75],[.64,2.0],[.58,2.2],[.43,2.3]],C.chrome,[0,FY,0],[PI/2,0,0],28);b.cyl(.43,.43,.04,C.dark,[0,FY,2.28],[PI/2,0,0]);
 for(let i=0;i<7;i++){const a=i/7*2*PI;b.cyl(.08,.1,.28,C.iron,[Math.cos(a)*.3,FY+Math.sin(a)*.3,2.28],[0,0,a-PI/2],10);}
 b.tor(.32,.05,C.leather,[0,FY+.57,-.55],[PI/2,0,0]);b.cyl(.3,.3,.1,C.dark,[0,FY+.55,-.55]);b.box(.42,.22,.02,C.glassT,[0,FY+.72,-.15],[-.4,0,0]);
 b.box(8.0,.11,1.35,wg,[0,1.0,.45]);b.box(8.6,.12,1.4,wg,[0,2.72,.75]);for(const s of[-1,1]){b.cyl(.675,.675,.11,wg,[s*4.0,1.0,.45],null,24);b.cyl(.7,.7,.12,wg,[s*4.3,2.72,.75],null,24);
  b.box(2.2,.02,.04,C.dark,[s*2.9,2.79,.2]);for(const[y,z]of[[2.785,.75],[.94,.45]]){b.cyl(.5,.5,.012,bl,[s*3.2,y,z],null,24);b.cyl(.33,.33,.014,C.white,[s*3.2,y+(y>2?.002:-.002),z],null,24);b.cyl(.15,.15,.016,C.red,[s*3.2,y+(y>2?.004:-.004),z],null,20);}}
 for(let i=-6;i<=6;i++){if(Math.abs(i)===5)continue;b.box(.04,.025,1.32,C.gold,[i*.65,2.79,.75]);b.box(.04,.025,1.28,C.gold,[i*.62,1.065,.45]);}
 for(const s of[-1,1]){pRod(b,[s*.3,FY+.45,1.1],[s*.55,2.67,1.15],.035,st);pRod(b,[s*.3,FY+.45,.2],[s*.55,2.67,.35],.035,st);const x=s*3.0;
  pRod(b,[x,1.05,.95],[x,2.67,1.25],.045,st);pRod(b,[x,1.05,-.05],[x,2.67,.25],.045,st);pRod(b,[s*.6,1.06,.5],[x,2.66,.75],.009,C.wire);pRod(b,[s*.6,2.66,.75],[x,1.06,.5],.009,C.wire);pRod(b,[x,1.06,.5],[s*4.1,2.66,.7],.009,C.wire);
  pRod(b,[s*.3,FY-.5,1.2],[s*.75,.42,.7],.04,C.steel);pRod(b,[s*.3,FY-.5,.2],[s*.75,.42,.7],.04,C.steel);}
 b.cyl(.05,.05,1.6,C.steel,[0,.42,.7],[0,0,PI/2]);
 b.box(2.6,.06,.8,wg,[0,FY+.05,-4.15]);for(const s of[-1,1])b.cyl(.4,.4,.06,wg,[s*1.3,FY+.05,-4.15],null,20);b.box(3.4,.02,.03,C.dark,[0,FY+.09,-4.45]);
 const fin=(pts,mt)=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),{depth:.07,bevelEnabled:false}).translate(0,0,-.035).rotateY(-PI/2);b.a(g,mt,[0,FY,0]);};
 fin([[-3.7,.15],[-4.45,1.05],[-4.82,1.1],[-4.82,.15]],fu);fin([[-4.84,.0],[-4.84,1.12],[-5.05,1.15],[-5.25,.85],[-5.2,-.05]],bl);fin([[-4.86,.35],[-4.86,.7],[-5.23,.7],[-5.25,.35]],C.white);
 pRod(b,[0,FY-.3,-3.9],[0,.62,-4.3],.04,C.iron);pRod(b,[.45,FY-.1,1.8],[.5,FY-.25,.3],.04,C.iron);pDone(b,k);
 for(const s of[-1,1])pW(m,pWG(.42,{col:pPaint(0xf2efe6,.3,.05),disc:1,tyre:.08,w:.16,s,cap:C.chrome}),[s*.82,.42,.7],.42,W);
 let th=0;const dy=.62-PV[1],dz=-4.3-PV[2],c0=-PV[1];for(let i=0;i<20;i++)th-=(dy*Math.cos(th)-dz*Math.sin(th)-c0)/(-dy*Math.sin(th)-dz*Math.cos(th));af.rotation.x=th;
 const pg=G(k,[0,FY,2.42]),pq=new Bld(),pw=GL(0x8a5a2e,.25,.1);for(const s of[-1,1]){pq.box(.18,1.2,.05,pw,[0,s*.64,0],[0,s*.28,0]);pq.box(.19,.1,.06,C.brass,[0,s*1.2,0],[0,s*.28,0]);}pq.lat([[.15,0],[.12,.12],[.06,.2],[.001,.24]],C.chrome,[0,0,0],[PI/2,0,0]);pDone(pq,pg);
 const disc=new THREE.Mesh(new THREE.CircleGeometry(1.25,40),new THREE.MeshBasicMaterial({color:0x6a4a2a,transparent:true,opacity:.1,depthWrite:false,side:THREE.DoubleSide}));pg.add(disc);
 const spin=o.spin!==false;disc.visible=spin;m.W=W;m.tk=t=>{pg.rotation.z=spin?t*31:0;};return m;});
// ---------- 8. airship (moored; o.alt lifts it) ----------
defProp('airship',{title:'Airship',len:40,desc:'40 m silver-cream envelope with gold frame rings, red nose cap, nose band and cross tail fins, cream gondola with a window band and gold stripe, two engine pods with spinning pusher propellers, mooring ropes. Moored on its bumper wheel by default; o.alt = hover height.',opts:'col col2 alt lights'},o=>{
 const m=G(null),alt=o.alt||0,k=G(m,[0,alt,0]),C=PM,env=pPaint(o.col??0xdcd6c8,.3,.35),acc=pPaint(o.col2??0xc8282e),cr=pPaint(0xf4ead2,.3,.05),b=new Bld(),EY=8.2,Lh=20,Rm=5;
 const rr=z=>{const u=cl((z+Lh)/(2*Lh)),x=Math.pow(u,1.25);return Rm*Math.pow(Math.max(0,Math.sin(PI*x)),lerp(.95,.42,u));};
 const pts=[];for(let i=0;i<=44;i++){const z=-Lh+2*Lh*i/44;pts.push([Math.max(.001,rr(z)),z]);}b.lat(pts,env,[0,EY,0],[PI/2,0,0],40);
 for(let j=1;j<=9;j++){const z=-Lh+j*4;b.tor(rr(z)+.02,.06,C.gold,[0,EY,z]);}
 b.lat([[rr(12)+.04,12],[rr(13)+.04,13],[rr(14)+.04,14]],acc,[0,EY,0],[PI/2,0,0],40);const np=[];for(let i=0;i<=8;i++){const z=18.2+i*(1.8/8);np.push([Math.max(.001,rr(z)+.03),z]);}np.push([.001,20.03]);b.lat(np,acc,[0,EY,0],[PI/2,0,0],40);
 const fg=new THREE.ExtrudeGeometry(new THREE.Shape([[-10,0],[-17,6.4],[-19.6,6.4],[-19.4,0]].map(p=>new THREE.Vector2(...p))),{depth:.2,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:2}).translate(0,0,-.1).rotateY(-PI/2);
 const fg2=new THREE.ExtrudeGeometry(new THREE.Shape([[-17.1,4.2],[-17.1,6.42],[-19.62,6.42],[-19.55,4.2]].map(p=>new THREE.Vector2(...p))),{depth:.24,bevelEnabled:false}).translate(0,0,-.12).rotateY(-PI/2);
 for(let q=0;q<4;q++){b.a(fg,env,[0,EY,0],[0,0,q*PI/2]);b.a(fg2,acc,[0,EY,0],[0,0,q*PI/2]);}
 b.box(2.2,1.8,7.0,cr,[0,1.45,3]);b.a(new THREE.CylinderGeometry(1.1,1.1,1.8,22,1,false,-PI/2,PI),cr,[0,1.45,6.5],null,[1,1,.8]);b.a(new THREE.CylinderGeometry(1.1,1.1,1.8,22,1,false,PI/2,PI),cr,[0,1.45,-.5],null,[1,1,.5]);
 const win=o.lights?C.lit:C.glass;for(const s of[-1,1]){for(let i=0;i<6;i++){b.box(.03,.62,.78,C.gold,[s*1.11,1.75,.25+i*1.05]);b.box(.04,.54,.7,win,[s*1.115,1.75,.25+i*1.05]);}b.box(.03,.08,7,C.gold,[s*1.11,1.12,3]);}
 for(let i=0;i<5;i++){const a=-.9+i*.45;b.box(.5,.5,.04,win,[Math.sin(a)*1.1,1.75,6.5+Math.cos(a)*.88],[0,a,0]);}
 b.box(1.8,.2,6.4,C.black,[0,.5,3]);b.box(2.3,.1,7.1,acc,[0,2.38,3]);
 for(const s of[-1,1]){for(const z of[0,3,6])pRod(b,[s*.8,2.4,z],[s*1.6,EY-Math.sqrt(Math.max(0,rr(z)**2-2.56))+.1,z],.05,C.steel);pRod(b,[s*.8,2.4,0],[s*1.6,EY-Math.sqrt(rr(3)**2-2.56),3],.015,C.wire);pRod(b,[s*.8,2.4,6],[s*1.6,EY-Math.sqrt(rr(3)**2-2.56),3],.015,C.wire);
  const x=s*4.2;b.lat([[.001,-1.6],[.35,-1.3],[.5,-.4],[.45,.6],[.2,1.1],[.001,1.2]].map(([r,z])=>[r,z]),cr,[x,3.4,-2],[PI/2,0,0],20);b.tor(.5,.04,C.gold,[x,3.4,-2.2]);
  pRod(b,[x,3.4,-2],[s*2.3,EY-Math.sqrt(rr(-2)**2-5.3),-2],.07,C.steel);pRod(b,[x,3.4,-1.5],[s*1.0,2.3,-.3],.06,C.steel);for(let i=0;i<4;i++)b.box(.04,.18,.06,C.dark,[x+s*.42,3.4,-1.0+i*.3]);}
 if(!alt){for(const s of[-1,1])pRod(b,[0,EY-1.2,19.4],[s*2.2,0,23.5],.025,C.rope);b.cyl(.3,.4,.15,C.iron,[0,.08,23.5]);}pDone(b,k);
 if(!alt)pW(k,pWG(.3,{col:C.red,disc:1,tyre:.07,w:.14,s:1}),[0,.3,3.5],.3);
 const PG=[-1,1].map(s=>{const g=G(k,[s*4.2,3.4,-3.65]),q=new Bld();const pw=GL(0x8a5a2e,.25,.1);for(let i=0;i<4;i++)q.box(.16,1.05,.05,pw,[Math.sin(i*PI/2)*.55,Math.cos(i*PI/2)*.55,0],[0,.3,-i*PI/2]);q.sph(.12,C.brass,[0,0,0]);pDone(q,g);return g;});
 m.tk=t=>{PG.forEach((g,i)=>g.rotation.z=t*(14+i));if(alt){k.position.y=alt+.25*Math.sin(t*.4);k.rotation.z=.01*Math.sin(t*.3);}};return m;});
// ---------- 9. hot-air balloon ----------
defProp('balloon',{title:'Hot-air balloon',len:14,desc:'14 m striped glossy envelope (16 gores) with a blue zig-zag belt, load ring and cables, burner frame with twin coils and flickering flame bursts plus glow, wicker basket with leather padded rim and sandbags. go = altitude; o.alt start height; o.fire:false to switch the burner off.',opts:'col col2 alt fire'},o=>{
 const m=G(null),k=G(m,[0,o.alt||0,0]),C=PM,b=new Bld(),c1=new THREE.Color(o.col??0xd8302c).getStyle(),c2=new THREE.Color(o.col2??0xf6c53a).getStyle();
 const gtx=ctex(1024,512,(x,w,h)=>{const n=16;for(let i=0;i<n;i++){x.fillStyle=i%2?c2:c1;x.fillRect(i*w/n,0,w/n+1,h);}x.fillStyle='#1d3f8f';x.fillRect(0,h*.36,w,h*.1);x.fillStyle='#f6e7b0';for(let i=0;i<32;i++){x.beginPath();x.moveTo(i*w/32,h*.455);x.lineTo((i+.5)*w/32,h*.375);x.lineTo((i+1)*w/32,h*.455);x.fill();}
  x.fillStyle='rgba(60,30,20,.35)';for(let i=0;i<n;i++)x.fillRect(i*w/n-1,0,2,h);x.fillStyle='#1d3f8f';x.fillRect(0,h*.9,w,h*.1);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(0,h*.355,w,3);x.fillRect(0,h*.46,w,3);});
 const env=GL(0xffffff,.36,.05,{map:gtx});b.lat([[1.25,0],[2.0,1.3],[3.6,3.2],[5.4,5.6],[6.6,8.0],[7.0,9.9],[6.7,11.9],[5.7,13.6],[4.0,15.0],[2.0,15.8],[.001,16.05]],env,[0,4.0,0],null,36);
 b.a(new THREE.CylinderGeometry(1.25,1.0,.7,24,1,true),pPaint(o.col2??0xf6c53a,.35,.05,{side:THREE.DoubleSide}),[0,3.65,0]);b.tor(1.25,.05,C.steel,[0,4.0,0],[PI/2,0,0]);
 const wk=LM(0xffffff,{map:PTX.wick});b.box(1.25,1.05,1.25,wk,[0,.525,0]);b.box(1.3,.06,1.3,C.dark,[0,.03,0]);for(const s of[-1,1]){b.box(1.36,.13,.15,C.leather,[0,1.09,s*.63]);b.box(.15,.13,1.36,C.leather,[s*.63,1.09,0]);}
 for(const sx of[-1,1])for(const sz of[-1,1]){pRod(b,[sx*.56,1.12,sz*.56],[sx*.45,2.45,sz*.45],.035,C.leather);b.sph(.13,LM(0xd8c49a),[sx*.69,.75,sz*.2],[.8,1.25,.8]);pRod(b,[sx*.66,1.05,sz*.2],[sx*.66,.9,sz*.2],.01,C.rope);}
 for(const s of[-1,1]){b.box(.95,.05,.05,C.steel,[0,2.45,s*.45]);b.box(.05,.05,.95,C.steel,[s*.45,2.45,0]);b.tor(.15,.04,C.steel,[s*.17,2.56,0],[PI/2,0,0]);b.cyl(.06,.06,.25,C.brass,[s*.17,2.4,0]);}
 b.cyl(.17,.17,.75,C.steel,[.3,.75,.3]);b.cyl(.17,.17,.75,C.steel,[-.3,.75,-.3]);
 for(let i=0;i<8;i++){const a=i/8*2*PI+PI/8,cx=Math.cos(a)>0?.45:-.45,cz=Math.sin(a)>0?.45:-.45;pRod(b,[Math.cos(a)*1.25,4.0,Math.sin(a)*1.25],[cx,2.45,cz],.015,C.wire);}
 pDone(b,k);const fl=pFlame(k,[0,2.62,0],.2,1.5,1),gw=glow(k,[0,3.1,0],0xffb050,3.2,0);
 m.lift=1;m.tk=t=>{const on=o.fire===false?0:cl((.38-Math.abs(fr(t*.21)-.2))*12);fl.fl(t,on);gw.material.opacity=.75*on;k.rotation.z=.012*Math.sin(t*.5);k.rotation.x=.01*Math.sin(t*.37);};return m;});
// ---------- 10. classic rocket (o.pad, o.fire) ----------
defProp('rocket',{title:'Classic finned rocket',len:14,desc:'14 m white-and-red finned rocket with brass portholes and gold seams, swept fins with gold edges standing on their tips, steel nozzle. o.pad: concrete pad with a red lattice gantry and service arms. o.fire: exhaust flame + billowing smoke; default vents a little vapour. go = altitude.',opts:'col col2 pad fire smoke lights'},o=>{
 const m=G(null),C=PM,acc=pPaint(o.col??0xd8302c),wh=pPaint(o.col2??0xf3f1ea,.22,.15),PY=o.pad?.8:0,k=G(m,[0,PY,0]),gnd=G(m),b=new Bld(),win=o.lights?C.lit:C.glass;
 b.lat([[.001,2.0],[.95,2.0],[1.25,2.5],[1.35,3.4],[1.35,8.0]],wh,[0,0,0],null,36);b.lat([[1.37,7.98],[1.37,8.65]],acc,[0,0,0],null,36);b.lat([[1.35,8.6],[1.32,9.6],[1.1,10.6]],wh,[0,0,0],null,36);
 b.lat([[1.1,10.58],[.84,11.6],[.52,12.6],[.24,13.4],[.07,13.9],[.001,14.0]],acc,[0,0,0],null,36);b.sph(.08,C.brass,[0,14.02,0]);
 for(const y of[3.4,5.7,7.98,8.65,10.6])b.tor(y===3.4||y===5.7?1.355:y>10?1.11:1.375,.03,C.brass,[0,y,0],[PI/2,0,0]);
 for(const[y,r]of[[4.6,1.35],[6.6,1.35],[9.5,1.33]]){b.tor(.27,.06,C.brass,[0,y,r+.01]);b.cyl(.23,.23,.04,win,[0,y,r-.01],[PI/2,0,0]);for(let i=0;i<8;i++){const a=i/8*2*PI;b.sph(.025,C.brass,[Math.cos(a)*.36,y+Math.sin(a)*.36,r+.005]);}}
 const fs=new THREE.Shape([[.9,6.2],[3.2,1.9],[3.4,0],[2.6,0],[.9,1.9]].map(p=>new THREE.Vector2(...p)));const fgeo=new THREE.ExtrudeGeometry(fs,{depth:.2,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:2}).translate(0,.04,-.1);
 for(let q=0;q<4;q++){const a=q*PI/2+PI/4,c=Math.cos(a),s=Math.sin(a);b.a(fgeo,acc,[0,0,0],[0,a,0]);pRod(b,[.9*c,6.2,-.9*s],[3.2*c,1.9,-3.2*s],.05,C.brass);pRod(b,[3.2*c,1.9,-3.2*s],[3.42*c,.05,-3.42*s],.05,C.brass);}
 const st=GL(0x55585e,.3,.8);b.lat([[.62,.95],[.55,1.3],[.43,1.75],[.4,2.0]],st,[0,0,0],null,28);b.cyl(.56,.56,.02,C.dark,[0,1.0,0]);b.cyl(.96,.96,.06,C.iron,[0,2.0,0]);pDone(b,k);
 if(o.pad){const pd=new Bld(),rg=GL(0xc8322a,.4,.2),con=LM(0xc9c4b8);pd.cyl(5.5,5.8,.8,con,[0,.4,0],null,40);pd.cyl(5.52,5.52,.12,LM(0xf2c23a),[0,.74,0],null,40);pd.cyl(1.6,1.6,.02,C.dark,[0,.81,0],null,24);
  const TX0=4.6;for(const dx of[-1,1])for(const dz of[-1,1])pd.box(.2,16,.2,rg,[TX0+dx,8.8,dz]);for(let i=0;i<=10;i++){const y=1+i*1.55;for(const dz of[-1,1])pd.box(2.1,.12,.12,rg,[TX0,y,dz]);for(const dx of[-1,1])pd.box(.12,.12,2.1,rg,[TX0+dx,y,0]);
   if(i<10)for(const dz of[-1,1])pRod(pd,[TX0-1,y,dz],[TX0+1,y+1.55,dz],.05,rg);}for(const y of[6.6,11.6])pd.box(TX0-1.9,.2,.6,rg,[(TX0+1.6)/2+.2,y,0]);pd.box(2.4,.15,2.4,rg,[TX0,16.8,0]);pDone(pd,m);}
 let fl=null,sm=null,gw=null;if(o.fire){fl=pFlame(k,[0,1.0,0],.6,5.5,-1);gw=glow(k,[0,.2,0],0xffa040,9,.8);sm=smoke(gnd,[0,PY,0],{n:24,c:0xf2efe8,op:.8,size:3.2,rise:.35,spread:5,drift:[1.4,.5],speed:1.1});}
 else if(o.smoke!==false)sm=smoke(gnd,[1.0,2.1+PY,.4],{n:10,c:0xffffff,op:.35,size:.9,rise:-.08,spread:.8,drift:[.6,.2],speed:.7});
 m.lift=1;m.gofn=d=>{gnd.position.y=-d;};m.tk=t=>{fl&&fl.fl(t,1);gw&&(gw.material.opacity=.7+.2*Math.sin(t*31));sm&&sm(t);};return m;});
// ---------- 11. three-masted sailing ship ----------
defProp('sailship',{title:'Three-masted sailing ship',len:39,desc:'Black hull with a gold sheer line, ochre gun-port band with ports, copper bottom; plank deck, rails, carved stern castle with glowing gallery windows and brass lanterns, gold figurehead, three masts with tops and yards, twelve billowing square sails and two jibs, shrouds and stays, waving red pennants; rocks gently. Origin = waterline.',opts:'col col2 lights'},o=>{
 const m=G(null),k=G(m),C=PM,b=new Bld(),L=30,B=8,D=3.6,DY=1.6,band=new THREE.Color(o.col??0xe6b43a).getStyle(),hc=new THREE.Color(o.col2??0x1d1a1e).getStyle();
 const htx=hullBands([[0,256,hc],[0,8,'#e8c050'],[30,54,band,(x,a,c)=>{x.fillStyle='#16110e';for(let i=0;i<44;i++)x.fillRect(i*512/44+3,a+4,7,c-a-8);}],[56,58,'#e8c050'],[124,131,'#f2ede0'],[131,256,'#b8542a']]);
 const[hg,dg]=hullGeo(L,B,D);b.a(hg,GL(0xffffff,.32,.08,{map:htx}),[0,DY,0]);b.a(dg,LM(0xffffff,{map:rep(TXS.plank,.25,.25)}),[0,DY+.01,0]);
 const edge=a=>{const x=Math.cos(a),z=Math.sin(a),f=z>0?Math.pow(1-z,.75)*.98+.02:1-.25*Math.pow(-z,3);return[x*B/2*f*.97,DY+(z>0?z*z*.35*D:0),z*L/2*.97];};
 const rail=pPaint(0x6a3a1e,.4,.05);for(let i=0;i<48;i++){const p0=edge(i/48*2*PI),p1=edge((i+1)/48*2*PI);pRod(b,[p0[0],p0[1]+.9,p0[2]],[p1[0],p1[1]+.9,p1[2]],.07,C.gold,.07,6);if(i%2===0)pRod(b,p0,[p0[0],p0[1]+.9,p0[2]],.05,rail,.05,6);}
 const cas=pPaint(0x7a4424,.35,.05);b.box(5.2,1.9,5.6,cas,[0,DY+.95,-11.8]);b.box(5.36,.14,5.76,C.gold,[0,DY+1.9,-11.8]);b.box(5.3,.08,5.7,C.gold,[0,DY+1.2,-11.8]);
 for(let i=0;i<4;i++){b.box(.8,.75,.05,C.gold,[-1.65+i*1.1,DY+1.0,-14.62]);b.box(.66,.6,.06,o.lights!==false?C.lit:C.glass,[-1.65+i*1.1,DY+1.0,-14.64]);}
 for(const s of[-1,1]){b.cyl(.2,.26,.55,C.brass,[s*2.2,DY+2.35,-14.3]);b.cyl(.15,.15,.35,C.lit,[s*2.2,DY+2.35,-14.3]);b.lat([[.26,0],[.1,.25],[.001,.3]],C.brass,[s*2.2,DY+2.62,-14.3]);}
 b.box(4.6,.9,4,cas,[0,DY+.75,11]);b.box(4.7,.1,4.1,C.gold,[0,DY+1.2,11]);b.sph(.45,C.brass,[0,DY+1.0,L/2+.2],[.7,1,1.4]);
 b.tor(.5,.05,C.woodD,[0,DY+2.5,-9.4]);for(let i=0;i<8;i++){const a=i/8*2*PI;pRod(b,[0,DY+2.5,-9.4],[Math.cos(a)*.62,DY+2.5+Math.sin(a)*.62,-9.4],.025,C.woodD);}b.box(.2,.6,.2,C.woodD,[0,DY+2.15,-9.5]);
 pRod(b,[0,DY+1.2,L/2-1],[0,DY+4.8,L/2+8.5],.24,C.woodD,.1);
 const MZ=[8,0,-8],MH=[22,25,18],SAILS=[],sailM=LM(0xf6eedc,{side:THREE.DoubleSide}),top=[];
 MZ.forEach((z,mi)=>{const H=MH[mi],sH=H/25;pRod(b,[0,DY,z],[0,DY+H,z],.36,C.woodD,.16,12);b.box(2.2,.15,1.7,C.woodD,[0,DY+H*.58,z]);b.box(1.2,.12,.9,C.woodD,[0,DY+H*.82,z]);b.sph(.2,C.brass,[0,DY+H+.1,z]);top.push([0,DY+H,z]);
  const ys=[.36,.58,.79,.95].map(f=>DY+H*f),ws=[15,12,9,6].map(w=>w*sH);
  ys.forEach((y,j)=>{b.cyl(.13,.1,ws[j],C.woodD,[0,y,z+.25],[0,0,PI/2],10);const yb=j?ys[j-1]+.25:DY+3.3,h=y-yb-.15,wb=j?ws[j-1]*.95:ws[0]*1.02;const sg=pMesh(k,pSailG(ws[j]*.96,wb,h,1.1*sH+.25),sailM,[0,y-.1,z+.32]);SAILS.push(sg);});
  for(const s of[-1,1])for(let q=0;q<4;q++){const ez=z-1.6+q*1.05;pRod(b,[s*B/2*.94,DY+1,ez],[s*.3,DY+H*.58,z],.03,C.wire);}for(const s of[-1,1])pRod(b,[s*1.05,DY+H*.58,z],[s*.15,DY+H*.82,z],.025,C.wire);});
 pRod(b,top[0],[0,DY+4.8,L/2+8.5],.03,C.wire);pRod(b,top[1],[0,DY+MH[0]*.82,8],.03,C.wire);pRod(b,top[2],[0,DY+MH[1]*.82,0],.03,C.wire);pRod(b,[0,DY+MH[2]*.6,-8],[0,DY+2,-14.5],.03,C.wire);
 const jibs=[[[0,DY+MH[0]*.7,8.3],[0,DY+2.7,L/2+1.5],[0,DY+4.2,L/2+6.5]],[[0,DY+MH[0]*.55,8.3],[0,DY+2.4,L/2-1],[0,DY+3.4,L/2+3.5]]];for(const[a,c,d]of jibs)SAILS.push(pMesh(k,pTriG(a,c,d,[.45,0,0]),sailM));
 pDone(b,k);const flagM=LM(0xd8282e,{side:THREE.DoubleSide}),FL=top.map(p=>{const f=pMesh(k,pTriG([0,0,0],[0,-.5,0],[0,-.25,3.2],[.05,0,0]),flagM,[p[0],p[1]+.35,p[2]]);return f;});
 m.tk=t=>{SAILS.forEach((s,i)=>{s.scale.z=1+.13*Math.sin(t*1.4+i*.7)+.04*Math.sin(t*4.1+i);});FL.forEach((f,i)=>{f.rotation.y=.25*Math.sin(t*3+i);f.rotation.x=.08*Math.sin(t*5.3+i);});k.rotation.z=.018*Math.sin(t*.6);k.rotation.x=.008*Math.sin(t*.45);k.position.y=.06*Math.sin(t*.8);};return m;});
// ---------- 12. paddle steamer ----------
defProp('steamboat',{title:'Paddle steamer',len:26,desc:'Navy hull with gold lines and red bottom, white saloon decks with window rows and red trim, promenade railings, wheelhouse, twin tall black funnels with red bands and gold crowns trailing smoke, big red paddle wheels turning inside half-round paddle boxes with gold sunburst rays, lifeboats, flags. Origin = waterline.',opts:'col col2 smoke lights'},o=>{
 const m=G(null),k=G(m),C=PM,b=new Bld(),L=26,B=6.4,D=2.2,DY=1.1,main=pPaint(o.col??0xc8282e),wt=GL(0xf8f5ee,.3,.05),hc=new THREE.Color(o.col2??0x1e3a6e).getStyle(),win=o.lights?C.lit:C.glass;
 const htx=hullBands([[0,256,hc],[0,9,'#f0c850'],[30,35,'#f0c850'],[79,85,'#ffffff'],[85,256,'#b8302a']]);const[hg,dg]=hullGeo(L,B,D);b.a(hg,GL(0xffffff,.3,.1,{map:htx}),[0,DY,0]);b.a(dg,LM(0xffffff,{map:rep(TXS.plank,.25,.25)}),[0,DY+.01,0]);
 b.box(4.6,2.1,13,wt,[0,DY+1.05,-1]);for(const s of[-1,1]){for(let i=0;i<11;i++){b.box(.03,.78,.78,C.gold,[s*2.3,DY+1.15,-6.6+i*1.18]);b.box(.04,.68,.68,win,[s*2.31,DY+1.15,-6.6+i*1.18]);}}b.box(4.64,.14,13.04,main,[0,DY+1.95,-1]);
 b.box(5.6,.14,16,C.woodL,[0,DY+2.17,-1]);b.box(5.64,.08,16.04,main,[0,DY+2.08,-1]);
 for(const s of[-1,1]){pRod(b,[s*2.75,DY+3.1,-9],[s*2.75,DY+3.1,7],.04,wt);for(let i=0;i<=14;i++)pRod(b,[s*2.75,DY+2.24,-9+i*16/14],[s*2.75,DY+3.1,-9+i*16/14],.03,wt);}for(const e of[-9,7])pRod(b,[-2.75,DY+3.1,e],[2.75,DY+3.1,e],.04,wt);
 b.box(3.6,1.6,8,wt,[0,DY+3.04,-2]);for(const s of[-1,1])for(let i=0;i<6;i++){b.box(.04,.6,.8,win,[s*1.81,DY+3.1,-5.2+i*1.28]);b.box(.03,.7,.9,C.gold,[s*1.8,DY+3.1,-5.2+i*1.28]);}b.box(4.2,.12,9,main,[0,DY+3.9,-2]);
 b.box(2.4,1.6,2.2,wt,[0,DY+3.04,4.2]);for(const s of[-1,1])b.box(.04,.7,1.6,win,[s*1.21,DY+3.2,4.2]);b.box(2.0,.7,.04,win,[0,DY+3.2,5.31]);b.box(2.8,.14,2.6,main,[0,DY+3.9,4.2]);b.lat([[.5,0],[.3,.3],[.001,.4]],C.brass,[0,DY+3.97,4.2]);
 const FX=[-.9,.9];for(const x of FX){b.cyl(.42,.46,7,C.black,[x,DY+7.4,1.2],null,24);b.cyl(.45,.45,.6,main,[x,DY+9.6,1.2],null,24);b.tor(.45,.05,C.gold,[x,DY+9.9,1.2],[PI/2,0,0]);b.lat([[.42,0],[.55,.25],[.7,.55],[.64,.62],[.45,.6]],C.brass,[x,DY+10.9,1.2],null,24);}
 for(const s of[-1,1]){pArc(b,2.35,2.55,-.1,PI+.1,1.3,main,[s*4.0,1.5,0]);pArc(b,.001,2.55,0,PI,.08,wt,[s*4.68,1.5,0]);b.a(new THREE.TorusGeometry(2.55,.06,6,28,PI),C.gold,[s*4.73,1.5,0],[0,-PI/2,0]);
  for(let i=0;i<9;i++){const a=(i+.5)/9*PI;b.box(.03,1.9,.12,C.gold,[s*4.73,1.5+Math.sin(a)*1.3,Math.cos(a)*1.3],[PI/2-a,0,0]);}b.box(1.5,.1,3.2,C.woodL,[s*3.4,DY+.1,0]);
  const[lh]=hullGeo(3,1.1,.45);b.a(lh,wt,[s*2.1,DY+2.75,-7.2]);for(const z of[-8,-6.4])pRod(b,[s*2.5,DY+2.24,z],[s*2.1,DY+3.8,z],.04,C.iron);}
 pRod(b,[0,DY,10],[0,DY+6,10],.08,C.woodD);pRod(b,[0,DY+3.9,-8.5],[0,DY+6.5,-9.5],.06,C.woodD);for(let i=0;i<20;i++){const a=i/20*2*PI,x=Math.cos(a),z=Math.sin(a);if(z<.35)continue;const f=Math.pow(1-z,.75)*.98+.02;b.cyl(.03,.03,.9,wt,[x*B/2*f*.95,DY+.45+z*z*.35*D,z*L/2*.95]);}
 pDone(b,k);const PW=[-1,1].map(s=>{const g=G(k,[s*4.0,1.5,0]),q=new Bld(),pr=pPaint(0xc8282e,.35,.05);for(const x of[-.5,.5]){q.tor(2.15,.06,C.black,[x,0,0],[0,PI/2,0]);q.tor(1.2,.05,C.black,[x,0,0],[0,PI/2,0]);for(let i=0;i<10;i++){const a=i/10*2*PI;q.box(.06,2.1,.08,C.black,[x,Math.cos(a)*1.05,Math.sin(a)*1.05],[a,0,0]);}}
  q.cyl(.25,.25,1.4,C.iron,[0,0,0],[0,0,PI/2]);for(let i=0;i<10;i++){const a=i/10*2*PI;q.box(1.15,.5,.08,pr,[0,Math.cos(a)*1.95,Math.sin(a)*1.95],[a,0,0]);}pDone(q,g);return g;});
 const SM=o.smoke!==false?FX.map(x=>smoke(k,[x,DY+11.6,1.2],{n:14,c:0x6e6e74,op:.5,size:1.5,rise:2.2,drift:[.3,-1.1],speed:.8})):[];
 const flagM=LM(0xd8282e,{side:THREE.DoubleSide}),FL=[pMesh(k,pTriG([0,0,0],[0,-.7,0],[0,-.35,-1.6],[.05,0,0]),flagM,[0,DY+6.5,-9.5]),pMesh(k,pTriG([0,0,0],[0,-.5,0],[0,-.25,-1.2],[.05,0,0]),flagM,[0,DY+6,10])];
 m.tk=(t,d)=>{PW.forEach(g=>g.rotation.x=(d||0)/2.0+(o.idle!==false?t*.8:0));SM.forEach(f=>f(t));FL.forEach((f,i)=>f.rotation.y=.3*Math.sin(t*3+i));k.rotation.z=.01*Math.sin(t*.7);k.position.y=.04*Math.sin(t*.9);};return m;});
// ---------- 13. rowing boat ----------
defProp('rowboat',{title:'Rowing boat',len:4.2,desc:'Clinker-style painted hull (blue, white gunwale band, red bottom) with varnished plank interior, floorboards, three thwarts, brass oarlocks, two oars that row (o.row:false to rest). Origin = waterline.',opts:'col row'},o=>{
 const m=G(null),k=G(m),C=PM,b=new Bld(),c1=new THREE.Color(o.col??0x2f78c4).getStyle(),L=4.2,B=1.45,D=.6,DY=.32;
 const tx=hullBands([[0,256,c1,(x)=>{x.fillStyle='rgba(0,0,0,.2)';for(let j=0;j<9;j++)x.fillRect(0,20+j*9,512,2);}],[0,18,'#f4efe2'],[92,256,'#c8402e']]);
 const[hg]=hullGeo(L,B,D);b.a(hg,GL(0xffffff,.3,.05,{map:tx}),[0,DY,0]);const inM=LM(0xd8a868,{map:rep(TXS.plank,1,1),side:THREE.BackSide});b.a(hg,inM,[0,DY+.004,0],null,[.95,.97,.95]);
 const bw=z=>{const zn=cl(z/(L/2),-1,1),f=zn>0?Math.pow(1-zn,.75)*.98+.02:1-.25*Math.pow(-zn,3);return B*f;};
 b.box(.7,.04,2.6,C.woodL,[0,DY-.42,0]);for(const z of[-1.1,.2,1.15])b.box(bw(z)*.9,.05,.26,C.woodL,[0,DY-.12,z]);
 for(let i=0;i<32;i++){const a0=i/32*2*PI,a1=(i+1)/32*2*PI,P=a=>{const x=Math.cos(a),z=Math.sin(a),f=z>0?Math.pow(1-z,.75)*.98+.02:1-.25*Math.pow(-z,3);return[x*B/2*f*.98,DY+.02+(z>0?z*z*.35*D:0),z*L/2*.98];};pRod(b,P(a0),P(a1),.035,C.woodD,.035,6);}
 const olx=bw(-.15)/2;for(const s of[-1,1])b.cyl(.03,.03,.1,C.brass,[s*olx,DY+.07,-.15]);b.tor(.06,.015,C.brass,[0,DY+.35,L/2-.05],[0,PI/2,0]);pDone(b,k,[inM]);
 const ow=pPaint(0xd8a060,.35,.05),OA=[-1,1].map(s=>{const g=G(k,[s*olx,DY+.1,-.15]),q=new Bld();pRod(q,[-s*.85,0,0],[s*2.15,0,0],.03,ow);q.box(.62,.17,.025,ow,[s*2.4,0,0]);q.cyl(.035,.035,.16,C.leather,[-s*.78,0,0],[0,0,PI/2]);pDone(q,g);g.s=s;return g;});
 m.tk=t=>{const row=o.row!==false,ph=t*1.3;OA.forEach(g=>{const s=g.s;g.rotation.y=row?s*.45*Math.sin(ph):s*.9;g.rotation.z=-s*(row?.28-.12*Math.max(0,Math.cos(ph)):.05);});k.rotation.z=.02*Math.sin(t*.9);k.position.y=.02*Math.sin(t*1.1);};return m;});
// ---------- 14. vintage submarine ----------
defProp('submarine',{title:'Vintage submarine',len:18,desc:'Riveted teal cigar hull with brass ring frames and portholes, red bottom with white boot-top, conning tower with brass rim, portholes, searchlight and periscope, deck casing with rail, dive planes, rudder and a turning brass propeller. Surfaced; origin = waterline.',opts:'col lights'},o=>{
 const m=G(null),k=G(m),C=PM,b=new Bld(),Lh=9,Rm=1.5,CY=.35,mc=new THREE.Color(o.col??0x1f9a8a).getStyle(),main=pPaint(o.col??0x1f9a8a,.28,.25),win=o.lights?C.lit:C.glass;
 const tx=ctex(512,8,(x,w,h)=>{x.fillStyle=mc;x.fillRect(0,0,w,h);x.fillStyle='#b8302a';x.fillRect(0,0,w*.2,h);x.fillRect(w*.8,0,w*.2,h);x.fillStyle='#f2ede0';x.fillRect(w*.2,0,w*.018,h);x.fillRect(w*.782,0,w*.018,h);});
 const rr=z=>{const u=cl((z+Lh)/(2*Lh));return Rm*Math.pow(Math.max(0,Math.sin(PI*Math.pow(u,1.2))),lerp(.9,.35,u));};
 const pts=[];for(let i=0;i<=36;i++){const z=-Lh+2*Lh*i/36;pts.push([Math.max(.001,rr(z)),z]);}b.lat(pts,GL(0xffffff,.28,.25,{map:tx}),[0,CY,0],[PI/2,0,0],40);
 for(let z=-6.4;z<=7.4;z+=1.6)b.tor(rr(z)+.015,.035,C.brass,[0,CY,z]);
 b.box(1.2,.16,11,main,[0,CY+1.42,.5]);for(const s of[-1,1]){for(let i=0;i<9;i++)pRod(b,[s*.55,CY+1.5,-4.3+i*1.2],[s*.55,CY+2.0,-4.3+i*1.2],.02,C.steel);pRod(b,[s*.55,CY+2.0,-4.3],[s*.55,CY+2.0,5.3],.012,C.wire);
  for(let i=0;i<6;i++){const z=-4.5+i*1.7,r=rr(z),y=.55,x=s*Math.sqrt(Math.max(.01,r*r-y*y));b.tor(.17,.04,C.brass,[x,CY+y,z],[0,PI/2,0]);b.cyl(.14,.14,.03,win,[x-s*.01,CY+y,z],[0,0,PI/2]);}}
 b.box(1.3,1.5,3,main,[0,CY+2.15,1.0]);for(const e of[-1,1])b.cyl(.65,.65,1.5,main,[0,CY+2.15,1.0+e*1.5]);b.box(1.36,.1,3.1,C.brass,[0,CY+2.9,1.0]);for(const e of[-1,1])b.cyl(.68,.68,.1,C.brass,[0,CY+2.9,1.0+e*1.5]);
 for(const s of[-1,1])for(const z of[.4,1.6]){b.tor(.13,.03,C.brass,[s*.66,CY+2.4,z],[0,PI/2,0]);b.cyl(.1,.1,.03,win,[s*.65,CY+2.4,z],[0,0,PI/2]);}
 pRod(b,[0,CY+2.9,1.4],[0,CY+5.3,1.4],.08,C.steel);b.box(.18,.3,.34,C.steel,[0,CY+5.4,1.5]);b.cyl(.06,.06,.02,C.glass,[0,CY+5.45,1.68],[PI/2,0,0]);pRod(b,[0,CY+2.9,.1],[0,CY+4.4,.1],.03,C.steel);
 b.cyl(.2,.24,.3,C.brass,[0,CY+3.1,2.4],[PI/2,0,0]);b.cyl(.18,.18,.02,C.lamp,[0,CY+3.1,2.56],[PI/2,0,0]);
 b.box(2.8,.06,.6,main,[0,CY-.2,6.3]);b.box(3.0,.08,.9,main,[0,CY,-7.6]);b.box(.08,2.2,1.0,main,[0,CY,-8.0]);b.lat([[.001,-.4],[.12,-.2],[.14,.2],[.001,.4]].map(([r,z])=>[r,z]),C.brass,[0,CY,-9.0],[PI/2,0,0],14);
 const np=[];for(let i=0;i<=6;i++){const z=7.6+i*(1.4/6);np.push([Math.max(.001,rr(z)+.02),z]);}np.push([.001,9.02]);b.lat(np,C.brass,[0,CY,0],[PI/2,0,0],40);pDone(b,k);
 const pg=G(k,[0,CY,-9.25]),q=new Bld();for(let i=0;i<3;i++){const a=i/3*2*PI;q.box(.12,.85,.04,C.brass,[Math.sin(a)*.45,Math.cos(a)*.45,0],[0,.4,-a]);}q.sph(.14,C.brass,[0,0,0]);pDone(q,pg);
 m.tk=t=>{pg.rotation.z=t*3;k.rotation.z=.012*Math.sin(t*.7);k.position.y=.05*Math.sin(t*.9);};return m;});
// ---------- 15. horse and cart ----------
defProp('horsecart',{title:'Horse and cart',len:5.6,desc:'Glossy chestnut horse (white socks, dark mane and tail, collar with brass hames, red saddle pad) with a walk cycle driven by go(), head nod and tail swish; red two-wheel cart with gold trim, big yellow spoked wheels with mudguards, seat, sacks.',opts:'col col2 horse'},o=>{
 const m=G(null),k=G(m,[0,0,-.1]),W=[],C=PM,coat=GL(o.horse??0x8a4a26,.42,.05),dk=GL(0x2a1a12,.5,.05),sock=LM(0xf4efe6),main=pPaint(o.col??0xc8322a),wc=pPaint(o.col2??0xf2c23a,.3,.1),hz=G(k,[0,0,1.3]),b=new Bld();
 b.sph(.45,coat,[0,1.38,0],[.82,.95,1.95]);b.sph(.37,coat,[0,1.4,.6]);b.sph(.4,coat,[0,1.42,-.58]);b.box(.5,.08,.42,C.red,[0,1.82,.05]);b.box(.52,.03,.44,C.gold,[0,1.79,.05]);b.a(new THREE.TorusGeometry(.4,.035,6,24),C.black,[0,1.38,.05],null,[.95,1.12,1]);
 for(const s of[-1,1])b.box(.03,.05,.9,C.black,[s*.34,1.45,-.15]);pDone(b,hz);
 const hd=G(hz,[0,1.6,.6]),h=new Bld(),hp=(x,y,z)=>[x,y-1.6,z-.6];pRod(h,hp(0,1.5,.55),hp(0,2.1,1.05),.27,coat,.15,14);h.sph(.17,coat,hp(0,2.14,1.12));pRod(h,hp(0,2.12,1.15),hp(0,1.95,1.45),.16,coat,.12,12);h.sph(.13,coat,hp(0,1.95,1.47),[.9,1,1.25]);h.sph(.06,dk,hp(0,1.9,1.6),[1.2,.8,.6]);
 for(const s of[-1,1]){h.sph(.035,C.dark,hp(s*.13,2.16,1.2));h.sph(.012,C.white,hp(s*.15,2.18,1.22));h.a(new THREE.ConeGeometry(.05,.18,6),coat,hp(s*.08,2.32,1.06),[-.2,0,s*.25]);h.box(.02,.04,.45,C.black,hp(s*.12,2.02,1.3),[.5,0,0]);}
 h.a(new THREE.TorusGeometry(.13,.02,6,16),C.black,hp(0,1.95,1.42),[0,0,0],[1,1.05,1]);for(let i=0;i<8;i++){const u=i/7;h.box(.07,.16,.15,dk,hp(0,lerp(2.28,1.72,u),lerp(1.05,.5,u)),[-.7,0,0]);}
 h.a(new THREE.TorusGeometry(.27,.07,8,20),C.black,hp(0,1.62,.72),[-.85,0,0]);h.a(new THREE.TorusGeometry(.3,.03,6,20),C.brass,hp(0,1.63,.74),[-.85,0,0]);pDone(h,hd);
 const tl=G(hz,[0,1.55,-.98]),tq=new Bld();pRod(tq,[0,0,0],[0,-.6,-.22],.08,dk,.06);tq.sph(.09,dk,[0,-.68,-.25],[1,1.8,1]);pDone(tq,tl);
 const LEG=[[-.2,.55,.25],[.2,.55,.75],[-.2,-.6,0],[.2,-.6,.5]].map(([x,z,off])=>{const lg=G(hz,[x,1.2,z]),u=new Bld();pRod(u,[0,.1,0],[0,-.55,0],z<0?.14:.11,coat,.08);pDone(u,lg);const kn=G(lg,[0,-.55,0]),l=new Bld();pRod(l,[0,0,0],[0,-.48,0],.065,coat,.055);l.cyl(.07,.08,.1,sock,[0,-.52,0]);l.cyl(.075,.09,.08,dk,[0,-.61,0]);pDone(l,kn);return{lg,kn,off};});
 const c=new Bld();c.box(1.6,.1,2.0,main,[0,1.05,-1.6]);for(const s of[-1,1]){c.box(.08,.45,2.0,main,[s*.8,1.32,-1.6]);c.box(.1,.05,2.04,C.gold,[s*.82,1.56,-1.6]);c.box(.02,.3,1.8,C.gold,[s*.845,1.3,-1.6]);c.box(.02,.24,1.74,main,[s*.85,1.3,-1.6]);
  pRod(c,[s*.55,1.1,-.6],[s*.46,1.55,1.95],.04,C.woodD);pArc(c,.8,.85,.25,2.9,.2,main,[s*.98,.75,-1.6]);c.box(.12,.12,.3,C.iron,[s*.86,.85,-1.6]);}
 c.box(1.6,.6,.08,main,[0,1.4,-.62]);c.box(1.6,.4,.08,main,[0,1.3,-2.58]);c.box(1.64,.05,.1,C.gold,[0,1.71,-.62]);c.box(1.4,.1,.35,C.woodD,[0,1.6,-.85]);c.box(1.4,.35,.08,C.woodD,[0,1.82,-1.05]);c.box(1.4,.12,.3,C.iron,[0,.8,-1.6]);
 for(const[x,z,r]of[[-.35,-2.0,.3],[.3,-2.2,.28],[0,-1.6,.26]])c.sph(r,LM(0xd8c8a0),[x,1.1+r*.6,z],[1,.65,1.4]);pDone(c,k);
 for(const s of[-1,1])pW(k,pWG(.75,{col:wc,sp:12,w:.12,s}),[s*.98,.75,-1.6],.75,W);
 let ph=0;m.gofn=d=>{ph=d/1.7*2*PI;for(const L of LEG){const a=ph+L.off*2*PI;L.lg.rotation.x=.38*Math.sin(a);L.kn.rotation.x=Math.max(0,-Math.cos(a))*.8;}hz.position.y=.025*Math.sin(2*ph);};
 m.W=W;m.tk=t=>{tl.rotation.z=.3*Math.sin(t*1.7);tl.rotation.x=.12+.05*Math.sin(t*2.3);hd.rotation.x=.04*Math.sin(t*1.1)+.05*Math.sin(2*ph);};return m;});
// ---------- 16. vintage tractor ----------
defProp('tractor',{title:'Vintage tractor',len:3.2,desc:'Glossy red row-crop tractor: big cleated rear tyres and narrow tricycle front wheels with cream rims, long rounded bonnet, chrome-slotted grille, engine block, tall exhaust stack with puffs, air intake, steering wheel on a long column, pan seat, round fenders, lamps, drawbar.',opts:'col col2 smoke lights'},o=>{
 const m=G(null),k=G(m,[0,0,-.1]),W=[],b=new Bld(),C=PM,main=pPaint(o.col??0xd0281e),wc=pPaint(o.col2??0xf0e2bc,.3,.1);
 b.box(.25,.5,.3,C.iron,[0,.75,1.5]);b.box(.6,.07,.07,C.steel,[0,.36,1.5]);b.box(.5,.45,1.2,C.iron,[0,.88,.6]);for(let i=0;i<4;i++)for(const s of[-1,1])b.cyl(.06,.06,.16,C.steel,[s*.27,.98,.2+i*.25],[0,0,PI/2]);
 b.box(.62,.58,1.7,main,[0,1.32,.7]);pDome(b,.31,1.7,main,[0,1.61,.7],.4);b.box(.66,.72,.08,wc,[0,1.31,1.6]);for(let i=0;i<6;i++)b.box(.48,.04,.03,C.dark,[0,1.06+i*.1,1.645]);b.box(.04,.04,1.7,C.chrome,[0,1.735,.7]);
 for(const s of[-1,1])for(let i=0;i<4;i++)b.box(.02,.24,.06,C.dark,[s*.312,1.35,1.0+i*.12]);
 pRod(b,[.15,1.6,1.15],[.15,2.5,1.15],.05,C.black);b.cyl(.07,.07,.08,C.black,[.15,2.54,1.15]);pRod(b,[-.15,1.6,1.0],[-.15,2.1,1.0],.07,main);b.cyl(.11,.09,.14,main,[-.15,2.15,1.0]);
 b.box(.7,.6,.7,main,[0,.95,-.5]);b.cyl(.13,.16,1.4,main,[0,.78,-.55],[0,0,PI/2]);b.cyl(.3,.3,.7,main,[0,1.5,-.1],[PI/2,0,0]);
 for(const s of[-1,1]){pArc(b,.86,.92,.25,2.6,.44,main,[s*.82,.78,-.55]);b.box(.4,.04,.5,main,[s*.5,1.2,-.3]);b.cyl(.09,.1,.12,C.chrome,[s*.38,1.6,1.4],[PI/2,0,0]);b.cyl(.07,.07,.02,C.lamp,[s*.38,1.6,1.47],[PI/2,0,0]);pRod(b,[s*.31,1.45,1.35],[s*.38,1.55,1.4],.02,C.black);}
 pRod(b,[0,1.05,-.6],[0,1.45,-1.05],.04,C.steel);b.lat([[.001,0],[.22,.02],[.27,.1],[.28,.14]],main,[0,1.45,-1.05]);b.box(.4,.25,.05,main,[0,1.68,-1.32],[-.2,0,0]);
 pRod(b,[0,1.65,.3],[0,1.95,-.55],.03,C.black);b.tor(.22,.025,C.black,[0,1.97,-.6],[-2.8,0,0]);b.sph(.04,C.chrome,[0,1.97,-.6]);b.box(.12,.06,.5,C.iron,[0,.55,-1.05]);pDone(b,k);
 for(const s of[-1,1]){pW(k,pWG(.78,{col:wc,disc:1,tyre:.16,w:.36,s,tread:22}),[s*.82,.78,-.55],.78,W);pW(k,pWG(.36,{col:wc,disc:1,tyre:.09,w:.16,s,tread:12}),[s*.2,.36,1.5],.36,W);}
 const sm=o.smoke!==false?smoke(k,[.15,2.6,1.15],{n:10,c:0x5a5a60,op:.42,size:.5,rise:.9,drift:[.05,-.5],speed:1.4}):null;const GLs=o.lights?[-1,1].map(s=>glow(k,[s*.38,1.6,1.55],0xffe7a0,.8,.85)):[];
 m.W=W;m.tk=t=>{sm&&sm(t);};return m;});
// ---------- 17. dockside portal crane ----------
defProp('crane',{title:'Dockside portal crane',len:8,desc:'27 m yellow portal crane on rail bogies (wheels roll with go), braced portal legs, slewing red machinery house with windows, counterweight and glazed cab, A-frame and luffing cable, a 22 m lattice jib that swings, hook block with hazard stripes swaying on its cable.',opts:'col col2 swing'},o=>{
 const m=G(null),W=[],C=PM,main=pPaint(o.col??0xf2b01c,.3,.1),hc=pPaint(o.col2??0xc8322a),b=new Bld();
 for(const x of[-3,3]){for(const z of[-3,3]){b.box(.55,7.4,.55,main,[x,4.5,z]);b.box(.5,.35,1.5,main,[x,.78,z]);b.box(.62,.1,.62,C.black,[x,.95,z]);}b.box(.15,.1,12,C.steel,[x,.05,0]);for(let i=0;i<12;i++)b.box(.9,.06,.25,C.woodD,[x,.01,-5.5+i]);
  for(const e of[-1,1])pRod(b,[x,1.2,e*2.7],[x,7.6,-e*2.7],.09,main);}
 for(const z of[-3,3]){b.box(6.6,.8,.8,main,[0,8.2,z]);for(const e of[-1,1])pRod(b,[e*2.7,1.2,z],[-e*2.7,7.6,z],.09,main);}for(const x of[-3,3])b.box(.8,.8,6.6,main,[x,8.2,0]);
 for(let i=0;i<14;i++)b.box(.5,.05,.05,C.steel,[3.32,1.5+i*.45,2.7]);pRod(b,[3.55,1.3,2.7],[3.55,7.6,2.7],.03,C.steel);pDone(b,m);
 for(const x of[-3,3])for(const z of[-3,3])for(const dz of[-.45,.45])pW(m,pWG(.3,{col:C.red,disc:1,w:.12,s:Math.sign(x)}),[x,.4,z+dz],.3,W);
 const sl=G(m,[0,8.6,0]),q=new Bld(),win=C.glass;q.cyl(2.2,2.4,.4,C.iron,[0,.2,0],null,28);q.box(3.4,2.8,4.6,hc,[0,1.8,-.6]);q.box(3.6,.15,4.8,main,[0,3.25,-.6]);for(const s of[-1,1])for(let i=0;i<3;i++){q.box(.04,.6,.8,win,[s*1.71,2.2,-2.2+i*1.3]);q.box(.03,.7,.9,C.white,[s*1.705,2.2,-2.2+i*1.3]);}
 q.box(3.0,1.6,1.4,LM(0x4a4a4e),[0,1.4,-3.6]);for(let i=0;i<4;i++)q.box(3.02,.04,1.42,C.gold,[0,.7+i*.45,-3.6]);q.box(1.6,1.8,1.6,hc,[1.1,1.4,2.3]);q.box(1.4,1.0,.04,win,[1.1,1.7,3.11]);for(const s of[-1,1])q.box(.04,.8,1.2,win,[1.1+s*.81,1.7,2.3]);q.box(1.7,.12,1.7,main,[1.1,2.35,2.3]);
 for(const s of[-1,1]){pRod(q,[s*1.2,3.3,-1.8],[0,6.6,-.6],.1,main);pRod(q,[s*1.2,3.3,.9],[0,6.6,-.6],.1,main);}q.sph(.18,C.red,[0,6.6,-.6]);
 const F=new THREE.Vector3(0,1.6,1.8),Dd=new THREE.Vector3(0,Math.sin(.85),Math.cos(.85)),Nn=new THREE.Vector3(0,Math.cos(.85),-Math.sin(.85)),JL=22,NS=14;
 const JP=(u,sx,sy)=>F.clone().addScaledVector(Dd,u*JL).add(new THREE.Vector3(sx*lerp(.75,.28,u),0,0)).addScaledVector(Nn,sy*lerp(.5,.22,u)).toArray();
 for(const sx of[-1,1])for(const sy of[-1,1])pRod(q,JP(0,sx,sy),JP(1,sx,sy),.08,main);
 for(let i=0;i<NS;i++){const u0=i/NS,u1=(i+1)/NS,a=i%2?1:-1;for(const sx of[-1,1])pRod(q,JP(u0,sx,a),JP(u1,sx,-a),.035,main);for(const sy of[-1,1])pRod(q,JP(u0,a,sy),JP(u1,-a,sy),.035,main);for(const sy of[-1,1])pRod(q,JP(u1,-1,sy),JP(u1,1,sy),.03,main);}
 q.cyl(.25,.25,1.7,C.steel,[0,1.6,1.8],[0,0,PI/2]);const T=F.clone().addScaledVector(Dd,JL);q.cyl(.32,.32,.2,C.red,[0,T.y,T.z],[0,0,PI/2]);pRod(q,[0,6.6,-.6],T.toArray(),.025,C.wire);pRod(q,[0,6.6,-.6],JP(.55,0,1),.025,C.wire);pDone(q,sl);
 const hk=G(sl,[0,T.y,T.z+.3]),hq=new Bld(),HL=11;pRod(hq,[-.08,0,0],[-.08,-HL,0],.02,C.wire);pRod(hq,[.08,0,0],[.08,-HL,0],.02,C.wire);hq.box(.7,.9,.4,main,[0,-HL-.4,0]);for(let i=0;i<3;i++)hq.box(.72,.12,.42,C.black,[0,-HL-.1-i*.28,0],[0,0,.5]);
 hq.cyl(.07,.07,.4,C.steel,[0,-HL-1.0,0]);hq.a(new THREE.TorusGeometry(.28,.07,8,20,PI*1.4),C.steel,[0,-HL-1.45,0],[0,0,PI*.8]);pDone(hq,hk);
 m.W=W;m.tk=t=>{sl.rotation.y=o.swing===false?0:.6*Math.sin(t*.12);hk.rotation.x=.03*Math.sin(t*.9);hk.rotation.z=.025*Math.sin(t*.7+1);};return m;});
// ---------- 18. smock windmill ----------
defProp('windmill',{title:'Windmill',len:9,desc:'Dutch smock mill: brick base with a green door, cream boarded octagonal tower with dark corner battens and white-framed windows, wooden stage with railing, red domed cap, four 9.6 m lattice sails (two clothed) turning on the windshaft, tail pole with a capstan wheel.',opts:'col col2 spin'},o=>{
 const m=G(null),C=PM,b=new Bld(),cap=pPaint(o.col??0xc0322a),tw=GL(o.col2??0xf1e6cc,.4,.05,{map:rep(PTX.board,3,1)}),bat=pPaint(0x3a2a1e,.4,.05),wd=C.woodD,O=[0,PI/8,0];
 b.a(new THREE.CylinderGeometry(4.0,4.3,2.4,8),LM(0xffffff,{map:rep(TX.brick,3,1)}),[0,1.2,0],O);b.a(new THREE.CylinderGeometry(2.5,3.8,11,8,1,true),tw,[0,7.9,0],O);
 for(let i=0;i<8;i++){const a=i/8*2*PI+PI/8;pRod(b,[3.83*Math.sin(a),2.4,3.83*Math.cos(a)],[2.53*Math.sin(a),13.4,2.53*Math.cos(a)],.08,bat);}
 b.box(1.0,1.9,.1,pPaint(0x2f6b3a,.35,.05),[0,.95,3.86]);b.box(1.2,.1,.2,C.white,[0,1.95,3.9]);
 for(const[y,a]of[[7.5,0],[10.5,0],[9,PI/2],[9,-PI/2],[6.5,PI]]){const r=lerp(3.8,2.5,(y-2.4)/11)*Math.cos(PI/8)+.03;b.box(.8,.9,.06,C.white,[Math.sin(a)*r,y,Math.cos(a)*r],[0,a,0]);b.box(.6,.7,.07,C.glass,[Math.sin(a)*(r+.01),y,Math.cos(a)*(r+.01)],[0,a,0]);}
 b.a(new THREE.CylinderGeometry(5.5,5.5,.2,8),wd,[0,3.6,0],O);for(let i=0;i<16;i++){const a=i/16*2*PI;pRod(b,[5.3*Math.sin(a),3.7,5.3*Math.cos(a)],[5.3*Math.sin(a),4.75,5.3*Math.cos(a)],.05,wd);pRod(b,[5.3*Math.sin(a),4.75,5.3*Math.cos(a)],[5.3*Math.sin(a+PI/8),4.75,5.3*Math.cos(a+PI/8)],.04,wd);}
 for(let i=0;i<8;i++){const a=i/8*2*PI;pRod(b,[3.9*Math.sin(a),2.6,3.9*Math.cos(a)],[5.1*Math.sin(a),3.5,5.1*Math.cos(a)],.08,wd);}
 b.a(new THREE.SphereGeometry(2.9,26,12,0,2*PI,0,PI/2),cap,[0,13.5,0],null,[1,.8,1.25]);b.a(new THREE.CylinderGeometry(2.95,2.95,.3,26),C.woodD,[0,13.5,0],null,[1,1,1.25]);
 pRod(b,[0,14.1,1.8],[0,14.45,3.7],.35,wd);pRod(b,[0,13.2,-2.9],[0,.75,-8.5],.16,wd);pRod(b,[-1.5,13.4,-2.4],[0,9.5,-5.3],.08,wd);pRod(b,[1.5,13.4,-2.4],[0,9.5,-5.3],.08,wd);
 b.tor(.62,.06,wd,[0,.7,-8.6],[0,PI/2,0]);for(let i=0;i<6;i++){const a=i/6*2*PI;pRod(b,[0,.7,-8.6],[0,.7+Math.cos(a)*.62,-8.6+Math.sin(a)*.62],.03,wd);}pDone(b,m);
 const sg=G(m,[0,14.45,4.0]),hq=new Bld();hq.cyl(.5,.5,.6,C.iron,[0,0,0],[PI/2,0,0]);hq.lat([[.4,0],[.25,.2],[.001,.3]],C.brass,[0,0,.3],[PI/2,0,0]);pDone(hq,sg);
 for(let i=0;i<4;i++){const g=G(sg);g.rotation.z=i*PI/2+.3;const q=new Bld();q.box(.32,9.6,.28,wd,[0,4.8,0]);q.box(.08,7.6,.08,C.woodL,[2.15,5.4,-.05]);q.box(.08,7.6,.08,C.woodL,[1.15,5.4,-.05]);q.box(.5,7.6,.04,C.woodL,[-.42,5.4,0]);
  for(let j=0;j<16;j++)q.box(2.1,.06,.06,C.woodL,[1.15,1.6+j*.5,-.05]);if(i%2===0)q.box(1.95,7.3,.02,C.canvas,[1.15,5.45,-.12]);pDone(q,g);}
 m.tk=t=>{sg.rotation.z=o.spin===false?0:-t*.6;};return m;});
