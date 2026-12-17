// ===================== CAST (work/cast.js): real 3D cartoon characters with ink outlines =====================
// API: CAST (definitions), mkChar(name,parent) -> c ; c.set(action,t,opts) ; c.face(expr,opts) ; c.hold(obj,'R'|'L'|'C') ; c.drop(side)
//      c.handPos(side) ; c.footY ; walkTo(c,t,path,speed,ground,opts) ; climbTo(c,t,opts) ; faceToward(c,point)
// All internals prefixed CAST_/cast. See work/CAST.md.
const CAST_PI=Math.PI,CAST_V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
// own ink hull material: thickness is a uniform (the engine's INK() shares one compiled program, so every thickness would collapse to the first one)
const CAST_INKC={};function CAST_ink(th){th=Math.max(.0015,Math.round(th*4000)/4000);if(CAST_INKC[th])return CAST_INKC[th];const m=new THREE.MeshBasicMaterial({color:0x140f0c,side:THREE.BackSide});const u={value:th};
 m.onBeforeCompile=sh=>{sh.uniforms.inkT=u;sh.vertexShader='uniform float inkT;\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*inkT;');};m.customProgramCacheKey=()=>'castInkV1';return CAST_INKC[th]=m;}
const CAST_MC={};
function castMat(c,kind='cloth',map){const k=c+'|'+kind+'|'+(map?map.uuid:'');if(CAST_MC[k])return CAST_MC[k];
 const P={skin:[.5,0,.35],cloth:[.82,0,.18],knit:[.95,0,.1],gloss:[.2,0,.85],hair:[.38,0,.6],metal:[.24,.9,1.2],gold:[.28,.9,1.1],plastic:[.28,0,.7],leather:[.45,0,.5],rubber:[.65,0,.25],glass:[.05,0,1.2],eye:[.12,0,.9],dark:[.3,0,.6],fur:[.72,0,.3]}[kind]||[.8,0,.2];
 const m=new THREE.MeshStandardMaterial({color:c,roughness:P[0],metalness:P[1],envMap:ENV,envMapIntensity:P[2],map:map||null});
 if(kind==='glass'){m.transparent=true;m.opacity=.07;m.depthWrite=false;}
 return CAST_MC[k]=m;}
// fabric textures
const CAST_TX={
 plaid:ctex(128,128,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.globalAlpha=.42;x.fillStyle='#7a1010';for(let i=0;i<4;i++){x.fillRect(i*32,0,12,h);x.fillRect(0,i*32,w,12);}x.globalAlpha=.25;x.fillStyle='#202020';for(let i=0;i<4;i++){x.fillRect(i*32+20,0,4,h);x.fillRect(0,i*32+20,w,4);}},[3,3]),
 denim:ctex(128,128,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);for(let i=0;i<500;i++){x.fillStyle=rnd()<.5?'rgba(0,0,40,.10)':'rgba(255,255,255,.18)';x.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1);}x.strokeStyle='rgba(0,0,30,.10)';for(let i=-h;i<w;i+=5){x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.stroke();}},[2,2]),
 check:ctex(64,64,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#bbb';for(let j=0;j<8;j++)for(let i=0;i<8;i++)if((i+j)%2)x.fillRect(i*8,j*8,8,8);},[4,4]),
 knit:ctex(64,64,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='rgba(0,0,0,.10)';x.lineWidth=2;for(let i=0;i<w;i+=8)for(let j=0;j<h;j+=8){x.beginPath();x.moveTo(i,j);x.lineTo(i+4,j+8);x.lineTo(i+8,j);x.stroke();}},[6,6]),
};
// ---------- geometry helpers ----------
function castM(p=[0,0,0],r=[0,0,0],s=[1,1,1]){return new THREE.Matrix4().compose(CAST_V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),CAST_V(...(typeof s==='number'?[s,s,s]:s)));}
// tapered capsule: top sphere centre at y=0 (radius r0), bottom sphere centre at y=-len (radius r1)
function castCapG(r0,r1,len,seg=16){const pts=[],n=7,sl=Math.asin(cl((r0-r1)/Math.max(len,1e-4),-.9,.9));
 for(let i=0;i<=n;i++){const a=-CAST_PI/2+(CAST_PI/2+sl)*i/n;pts.push(new THREE.Vector2(r1*Math.cos(a),-len+r1*Math.sin(a)));}
 for(let i=0;i<=n;i++){const a=sl+(CAST_PI/2-sl)*i/n;pts.push(new THREE.Vector2(r0*Math.cos(a),r0*Math.sin(a)));}
 return new THREE.LatheGeometry(pts,seg);}
const CAST_SPH=new THREE.SphereGeometry(1,26,18),CAST_SPHL=new THREE.SphereGeometry(1,16,12);
const castLath=(pts,seg=30,p0=0,pl=2*CAST_PI)=>{if(pts[0][1]>pts[pts.length-1][1])pts=pts.slice().reverse();return new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(Math.max(0,q[0]),q[1])),seg,p0,pl);};
// closed thin shell (skirts, coat tails, tabards): inner wall down, hem, outer wall up
const castShell=(top,r0,r1,L,th=.008,seg=34,p0=0,pl=2*CAST_PI)=>castLath([[r0-th,top],[r1-th,-L],[r1-th*.3,-L-th],[r1,-L],[r0,top]],seg,p0,pl);
// capsule from a to b (vectors arrays) radius r0 at a, r1 at b -> [geo, matrix]
function castSeg(a,b,r0,r1=r0){const A=CAST_V(...a),B=CAST_V(...b),d=B.clone().sub(A),L=d.length();const q=new THREE.Quaternion().setFromUnitVectors(CAST_V(0,-1,0),d.normalize());return [castCapG(r0,r1,L,12),new THREE.Matrix4().compose(A,q,CAST_V(1,1,1))];}
// part builder: merges primitives per material, adds an ink hull per material
class CAST_P{constructor(){this.m=new Map();}
 a(geo,mat,M,ink=true){let g=geo.index?geo.toNonIndexed():geo.clone();for(const n of Object.keys(g.attributes))if(!['position','normal','uv'].includes(n))g.deleteAttribute(n);if(!g.attributes.uv){g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));}
  if(M)g.applyMatrix4(M);if(!this.m.has(mat))this.m.set(mat,[[],[]]);const e=this.m.get(mat);e[0].push(g);if(ink)e[1].push(g);return this;}
 sph(r,mat,p,s=[1,1,1],rot,ink){const sc=typeof s==='number'?[s,s,s]:s;return this.a(CAST_SPH,mat,castM(p,rot||[0,0,0],sc.map(v=>v*r)),ink);}
 seg(a,b,r0,r1,mat,ink){const[g,M]=castSeg(a,b,r0,r1);return this.a(g,mat,M,ink);}
 done(P,th=.01,shadow=true){const out=[];for(const[mat,[gs,ig]]of this.m){const geo=mergeGeometries(gs);const m=new THREE.Mesh(geo,mat);m.castShadow=shadow&&!mat.transparent;m.receiveShadow=true;P.add(m);out.push(m);
   if(ig.length&&th>0){const ih=ig.length===gs.length?geo:mergeGeometries(ig);const o=new THREE.Mesh(ih,CAST_ink(th));o.castShadow=false;P.add(o);}}this.m=new Map();return out;}}
// ---------- body dimensions ----------
const CAST_AGE={
 kid:  {hr:.19, nk:.035,tor:.27,wu:.05,th:.205,sh:.19, an:.058,fl:.16, fw:.075,au:.165,al:.15, hl:.078,sx:.118,hx:.062,cr:.112,cd:.8, wr:.104,rt:[.06,.047],rs:[.047,.036],ru:[.042,.035],rf:[.037,.031],nr:.04},
 teen: {hr:.2,  nk:.045,tor:.37,wu:.07,th:.31, sh:.29, an:.068,fl:.2,  fw:.088,au:.235,al:.215,hl:.094,sx:.152,hx:.078,cr:.138,cd:.74,wr:.118,rt:[.068,.053],rs:[.052,.04], ru:[.047,.04], rf:[.041,.035],nr:.048},
 adult:{hr:.212,nk:.05, tor:.44,wu:.08,th:.36, sh:.34, an:.075,fl:.225,fw:.095,au:.27, al:.25, hl:.104,sx:.17, hx:.085,cr:.158,cd:.72,wr:.133,rt:[.075,.058],rs:[.057,.043],ru:[.052,.044],rf:[.045,.038],nr:.055},
};
function castDims(D){const A=CAST_AGE[D.age||'adult'],s=D.hs||1,w=D.wd||1,lw=D.lw||(1+(w-1)*.55),d={};
 for(const k in A)d[k]=Array.isArray(A[k])?A[k].map(v=>v*s*lw):A[k]*s;
 d.cr*=w;d.wr*=w*(D.hipW||1);d.sx*=1+(w-1)*.7;d.hx*=1+(w-1)*.45;d.nr*=lw;d.hr*=D.headS||1;d.cd*=D.cdS||1;
 if(D.armS){d.au*=D.armS;d.al*=D.armS;}
 d.legL=d.th+d.sh;d.hipH=d.an+d.sh+d.th;d.armL=d.au+d.al;d.fx=d.hx+.012*s;d.shY=d.hipH+d.wu+d.tor*.86;
 d.hunch=D.hunch||0;d.belly=D.belly||0;d.pl=d.hl*.52;d.pw=d.hl*.6;d.pd=d.hl*.34;d.fr=d.hl*.105;
 d.tL=d.fl*.68;d.pb=d.wr*.68;d.hL=d.fl*.2;d.H=d.hipH+d.wu+d.tor+d.nk+d.hr*1.92;return d;}
// chest radius at height y (chest local, y from waist pivot)
function castChestR(d,y){const t=d.tor,P=[[0,d.wr],[.32*t,lerp(d.wr,d.cr,.62)],[.62*t,d.cr],[.82*t,d.cr*.93],[.95*t,d.cr*.68],[1.0*t,d.cr*.36]];
 if(y<=.03)return d.wr*(1.07-.07*cl(y/.03));for(let i=1;i<P.length;i++)if(y<=P[i][0]){const u=(y-P[i-1][0])/(P[i][0]-P[i-1][0]);return lerp(P[i-1][1],P[i][1],ez(u));}return d.cr*.3;}
function castChestPts(d,k=1,y0=-.025,y1){const t=d.tor;y1=y1??t*1.02;const pts=[[0,y0]];const n=18;for(let i=0;i<=n;i++){const y=lerp(Math.max(y0,0),Math.min(y1,t),i/n);pts.push([castChestR(d,y)*k,y]);}pts.push([0,y1]);
 if(y0<0)pts.splice(1,0,[d.wr*k*1.05,y0+.004]);return pts;}
// point on chest surface (phi 0 = front, + towards character's left), height y, inflate k
function castCS(d,phi,y,k=1.02){const r=castChestR(d,y)*k;return [Math.sin(phi)*r,y,Math.cos(phi)*r*d.cd];}
// ---------- expressions ----------
const CAST_FX={
 neutral:{bL:0,bR:0,bA:0,lu:.12,ll:0,lt:0,ps:1,mw:.5,mc:.18,mo:0,ma:0,mt:0,mg:0,mv:0,bl:.45,tr:0,sw:0,ht:0,hd:0,hz:0},
 happy:{bL:.2,bR:.2,bA:.1,lu:.05,ll:.32,mw:.78,mc:.85,mo:.38,mt:1,mg:.6,bl:.8,hd:-.05},
 laugh:{bL:.4,bR:.4,bA:.2,lu:.62,ll:.6,lt:-.1,mw:.9,mc:.95,mo:.95,mt:1,mg:1,bl:1,hd:-.18},
 sad:{bL:-.05,bR:-.05,bA:.95,lu:.38,ll:.05,lt:-.35,mw:.5,mc:-.65,mo:.06,bl:.35,hd:.22},
 cry:{bL:.05,bR:.05,bA:1.1,lu:.55,ll:.35,lt:-.4,mw:.8,mc:-.75,mo:.62,mv:.7,mt:1,mg:.4,bl:.7,tr:1,hd:.12},
 angry:{bL:-.3,bR:-.3,bA:-1.1,lu:.3,ll:.12,lt:.55,mw:.62,mc:-.45,mo:.3,mt:1,bl:.3,hd:.08},
 shocked:{bL:.95,bR:.95,bA:.15,lu:0,ll:0,ps:.55,mw:.34,mc:0,mo:1,mg:.3,bl:.3,hd:-.08},
 scared:{bL:.65,bR:.65,bA:.75,lu:0,ll:0,ps:.6,lt:-.15,mw:.72,mc:-.3,mo:.5,mv:.9,mt:1,bl:.2,sw:1,hd:.05},
 think:{bL:.55,bR:-.25,bA:0,lu:.22,ll:.1,mw:.38,mc:-.1,mo:0,ma:.6,bl:.4,ht:.12,hz:.08,look:[.45,.35]},
 smug:{bL:.35,bR:-.15,bA:-.25,lu:.48,ll:.15,lt:.1,mw:.62,mc:.55,mo:0,ma:.85,bl:.55,hd:-.06,hz:-.06},
 tired:{bL:-.1,bR:-.1,bA:.35,lu:.58,ll:.08,lt:-.1,mw:.5,mc:-.18,mo:.06,bl:.2,hd:.12},
 determined:{bL:-.12,bR:-.12,bA:-.65,lu:.26,ll:.15,lt:.3,mw:.55,mc:.12,mo:0,ma:.25,bl:.45,hd:.05},
 confused:{bL:.65,bR:-.4,bA:.25,lu:.12,ll:0,mw:.45,mc:-.25,mo:.04,mv:.6,ma:.45,bl:.35,sw:.6,hz:.14},
 love:{bL:.3,bR:.3,bA:.25,lu:.08,ll:.15,ps:1.3,mw:.62,mc:.85,mo:.22,mt:0,mg:.5,bl:1.4,ht:1,hz:-.08},
 sleepy:{bL:-.05,bR:-.05,bA:.2,lu:.86,ll:.22,lt:-.05,mw:.38,mc:0,mo:.18,bl:.4,hd:.15,hz:.1},
 talk:{},
};
for(const k in CAST_FX)if(k!=='neutral')CAST_FX[k]={...CAST_FX.neutral,...CAST_FX[k]};
const CAST_FXK=Object.keys(CAST_FX.neutral).filter(k=>k!=='look');
function castFxResolve(e){if(!e)return {...CAST_FX.neutral};if(typeof e==='string')return {...(CAST_FX[e]||CAST_FX.neutral)};
 if(e.a!==undefined){const A=castFxResolve(e.a),B=castFxResolve(e.b),u=e.u??0,o={};for(const k of CAST_FXK)o[k]=lerp(A[k]??0,B[k]??0,u);o.look=u<.5?A.look:B.look;return o;}return {...CAST_FX.neutral,...e};}
// ---------- hand shapes ----------
const CAST_HS={open:{c:.08,ti:0,ix:.06,sp:.35},relax:{c:.42,ti:.3,ix:.32,sp:.08},fist:{c:1,ti:1,ix:1,sp:0},point:{c:1,ti:.85,ix:0,sp:0},grip:{c:.78,ti:.75,ix:.78,sp:0},spread:{c:0,ti:0,ix:0,sp:.75},flat:{c:0,ti:.1,ix:0,sp:.05},cup:{c:.3,ti:.2,ix:.3,sp:.05}};
const castHS=s=>typeof s==='string'?CAST_HS[s]||CAST_HS.relax:s;
// =============================================================================================
// CHARACTER BUILD
// =============================================================================================
function mkChar(name,parent=scene){const D=CAST[name];if(!D)throw new Error('no cast member '+name);if(D.quad)return castMkQuad(name,D,parent);
 const d=castDims(D),c={name,D,d,g:G(parent),B:{},F:{},held:{},_t:0,_fx:castFxResolve('neutral'),_fxo:{},_key:''};
 const g=c.g,B=c.B;B.body=G(g);B.hips=G(B.body,[0,d.hipH,0]);B.chest=G(B.hips,[0,d.wu,0]);B.head=G(B.chest,[0,d.tor+d.nk,0]);
 for(const s of 'LR'){const k=s==='L'?1:-1;
  B['sh'+s]=G(B.chest,[k*d.sx,d.tor*.86,-.005]);B['ua'+s]=G(B['sh'+s]);B['fa'+s]=G(B['ua'+s],[0,-d.au,0]);B['hd'+s]=G(B['fa'+s],[0,-d.al,0]);
  B['hp'+s]=G(B.hips,[k*d.hx,0,0]);B['th'+s]=G(B['hp'+s]);B['sn'+s]=G(B['th'+s],[0,-d.th,0]);B['ft'+s]=G(B['sn'+s],[0,-d.sh,0]);}
 const sk=castMat(D.skin,'skin');c.M={sk};
 castBuildBody(c);castBuildHead(c);for(const s of 'LR'){castBuildHand(c,s);castBuildShoe(c,s);}
 for(const a of (D.acc||[]))(CAST_ACC[a[0]]||(()=>console.error('no acc '+a[0])))(c,a[1]||{});
 c.legs=[{n:'L',x:d.fx,z:0,off:0},{n:'R',x:-d.fx,z:0,off:.5}];c.foot={an:d.an,tL:d.tL,hL:d.hL};
 c.gait=(kind,v)=>castGait(kind,v,d.legL,d);
 castApi(c);c.set('idle',0);c.face('neutral');return c;}
function castGait(kind,v,L,d){v=Math.max(.05,v);
 if(kind==='run')return {kind,D:2*L*cl(.75+.17*v/L,.85,1.75),s:.36,lift:L*.32,hs:.15,to:.75};
 if(kind==='sneak')return {kind,D:2*L*.62,s:.68,lift:L*.2,hs:.1,to:.5};
 if(kind==='crawl')return {kind,D:L*.55,s:.6,lift:L*.06,hs:0,to:0};
 return {kind:'walk',D:2*L*cl(.4+.19*v/L,.44,.86),s:.6,lift:L*.12,hs:.22,to:.55};}
// ---------- body, limbs, clothes ----------
function castBuildBody(c){const D=c.D,d=c.d,B=c.B,sk=c.M.sk,T=D.top||{},Bo=D.bot||{};
 const topM=castMat(T.c??0x3070c0,T.mk||'cloth',T.tx?CAST_TX[T.tx]:null),botM=castMat(Bo.c??0x3a3f58,Bo.mk||'cloth',Bo.tx?CAST_TX[Bo.tx]:null);c.M.top=topM;c.M.bot=botM;
 const legM=Bo.kind==='skirt'?castMat(Bo.legs??D.skin,Bo.legs?'cloth':'skin'):botM;
 const ink=.0095*(d.hr/.21);
 // pelvis / trousers seat
 let p=new CAST_P();const pr=d.wr;
 const pb=d.pb,pP=[[0,d.wu+.035],[pr*.9,d.wu+.035],[pr*1.03,d.wu*.35],[pr*1.0,-pb*.13],[pr*.8,-pb*.64],[pr*.42,-pb*.94],[0,-pb]];
 // under a long coat the seat is coat-coloured (only the front, seen through the coat opening, shows the trousers) so a bent hip never shows trousers through the tails
 if(T.coat){const g=(T.coat.gap??.42)*1.35;p.a(castLath(pP,10,-g,2*g),botM,castM([0,0,0],[0,0,0],[1,1,d.cd*1.02]));p.a(castLath(pP,28,g,2*CAST_PI-2*g),castMat(T.coat.c??T.c,T.coat.mk||'cloth'),castM([0,0,0],[0,0,0],[1,1,d.cd*1.02]));}
 else p.a(castLath(pP),botM,castM([0,0,0],[0,0,0],[1,1,d.cd*1.02]));
 if(Bo.belt!==false&&Bo.kind!=='skirt'&&!T.long&&!T.coat)p.a(new THREE.TorusGeometry(1,.09,8,30),castMat(Bo.beltC??0x3a2a20,'leather'),castM([0,d.wu+.02,0],[CAST_PI/2,0,0],[pr*.99,pr*.99*d.cd*1.02,pr*.99]));
 c.F.pelvis=p.done(B.hips,ink);
 // skirt / coat tails (on their own pivot so they can follow the thighs)
 if(Bo.kind==='skirt'){B.skirt=G(B.hips,[0,d.wu*.6,0]);const L=Bo.len??.6*d.th,H=L+d.wu*.6,fl=Math.max(Bo.flare??1.35,(d.hx+d.rt[1]+.02)*1.12/pr);
  const rH=Math.max(pr*1.08,(d.hx+d.rt[0])*1.07),skz=Math.min(1,d.cd*1.25*(fl<1.2?1.1:1)),prof=[[pr*.84,.05],[rH*.96-.01,-.02],[rH-.01,-.06],[pr*fl-.01,-H],[pr*fl-.003,-H-.01],[pr*fl,-H],[rH,-.06],[rH*.96,-.02],[pr*.86,.05]];c.F.skirt=[];
  // two halves (seams front and back), each follows its own thigh: legs never poke through when sitting, climbing or crawling
  for(const[s,ph0]of[['L',0],['R',CAST_PI]]){B['sk'+s]=G(B.skirt,[0,-d.wu*.6,0]);p=new CAST_P();p.a(castLath(prof,18,ph0,CAST_PI),botM,castM([0,d.wu*.6,0],[0,0,0],[1,1,skz]));
   if(Bo.hem)p.a(new THREE.TorusGeometry(1,.06,6,18,CAST_PI),castMat(Bo.hem),castM([0,-L+.004,0],[CAST_PI/2,0,ph0-CAST_PI/2],[pr*fl,pr*fl*skz,pr*.6]));
   c.F.skirt.push(...p.done(B['sk'+s],ink));}
  // short back panel fixed to the hips: hidden inside the skirt when standing, covers the seat when the halves swing forward (sitting)
  {p=new CAST_P();const sb=Math.max(d.pb,d.rt[0])*.85,y0=d.wu*.6;p.a(castLath([[0,y0+.04],[pr*.8,y0+.04],[rH*.95,y0-.02],[rH*.97,-sb*.4],[rH*.9,-sb],[0,-sb]],18,CAST_PI*.6,CAST_PI*.8),botM,castM([0,0,0],[0,0,0],[1,1,skz]));c.F.skirt.push(...p.done(B.hips,ink));}
  c.skR={y0:d.wu*.6,L:H,r0:rH,r1:pr*fl,cd:skz};c.skirtK=.75;}
 if(T.coat){const C=T.coat;B.skirt=B.skirt||G(B.hips,[0,d.wu*.6,0]);const L=C.len*d.legL,fl=C.flare??1.32,gap=C.gap??.42,cm=castMat(C.c??T.c,C.mk||'cloth');
  // two coat-tail halves (back vent at the seam), each follows its own thigh so legs never poke through
  const rH=Math.max(pr*1.16,(d.hx+d.rt[0])*1.1),prof=[[pr*.84,.08],[pr*1.07,.0],[rH-.01,-.05],[pr*fl-.01,-L],[pr*fl-.003,-L-.01],[pr*fl,-L],[rH,-.05],[pr*1.09,.0],[pr*.86,.08]];c.F.coat=[];
  for(const[s,ph0,ph1,sg]of[['L',gap,CAST_PI,1],['R',CAST_PI,2*CAST_PI-gap,-1]]){B['sk'+s]=G(B.skirt,[0,-d.wu*.6,0]);p=new CAST_P();p.a(castLath(prof,20,ph0,ph1-ph0),cm,castM([0,d.wu*.6,0],[0,0,0],[1,1,d.cd*1.1]));
   if(C.trim)for(let i=0;i<6;i++){const y0=-L*i/6,y1=-L*(i+1)/6,r0=lerp(rH,pr*fl,i/6),r1=lerp(rH,pr*fl,(i+1)/6);p.seg([Math.sin(sg*gap)*r0,y0+d.wu*.6,Math.cos(gap)*r0*d.cd*1.1],[Math.sin(sg*gap)*r1,y1+d.wu*.6,Math.cos(gap)*r1*d.cd*1.1],.012,.012,castMat(C.trim,'gold'));}
   c.F.coat.push(...p.done(B['sk'+s],ink));}
  {p=new CAST_P();const sb=Math.max(d.pb,d.rt[0])*.85,y0=d.wu*.6;p.a(castLath([[0,y0+.06],[pr*.84,y0+.06],[pr*1.05,y0],[rH*.96,y0-.04],[rH*.97,-sb*.4],[rH*.9,-sb],[0,-sb]],18,CAST_PI*.6,CAST_PI*.8),cm,castM([0,0,0],[0,0,0],[1,1,d.cd*1.1*.98]));c.F.coat.push(...p.done(B.hips,ink));}
  c.skR={y0:d.wu*.6,L,r0:rH,r1:pr*fl,cd:d.cd*1.1};c.skirtK=.72;}
 // chest / top
 p=new CAST_P();p.a(castLath(castChestPts(d),32),topM,castM([0,0,0],[0,0,0],[1,1,d.cd]));
 if(d.belly){const bs=[d.cr*.97,d.tor*.4,d.cr*d.cd*.7+d.cr*.3*d.belly];p.sph(1,topM,[0,d.tor*.24,d.cr*d.cd*.3],bs);if(T.front&&!(T.front.y0>.1)){const w=(T.front.w??.32)*1.05;p.a(new THREE.SphereGeometry(1,24,18,CAST_PI/2-w,2*w,.15,CAST_PI-.5),castMat(T.front.c,T.front.mk||'cloth'),castM([0,d.tor*.24,d.cr*d.cd*.3],[0,0,0],bs.map(v=>v*1.012)),false);}}
 if(T.front){const w=T.front.w??.32,y0=T.front.y0??0,y1=T.front.y1??d.tor*.99;p.a(castLath(castChestPts(d,1.012,y0,y1).slice(1,-1),10,-w,2*w),castMat(T.front.c,T.front.mk||'cloth'),castM([0,0,0],[0,0,0],[1,1,d.cd]));
  if(T.front.edge)for(const sg of[1,-1])for(let i=0;i<8;i++){const ya=lerp(y0+.01,y1-.03,i/8),yb=lerp(y0+.01,y1-.03,(i+1)/8);p.seg(castCS(d,sg*w,ya,1.02),castCS(d,sg*w,yb,1.02),.011,.011,castMat(T.front.edge,T.front.edgeMk||'cloth'));}}
 if(T.buttons){const b=T.buttons;for(const col of (b.cols||[0]))for(let i=0;i<b.n;i++){const y=lerp(b.y0??d.tor*.12,b.y1??d.tor*.8,i/Math.max(1,b.n-1));p.sph(b.r??.011,castMat(b.c??0xf0e6d0,'plastic'),castCS(d,col,y,1.03),[1,1,.6]);}}
 if(T.zip)for(let i=0;i<10;i++)p.seg(castCS(d,0,lerp(.02,d.tor*.93,i/10),1.012),castCS(d,0,lerp(.02,d.tor*.93,(i+1)/10),1.012),.006,.006,castMat(T.zip,'metal'),false);
 if(T.collar){const cc=castMat(T.collar.c??T.c,T.collar.mk||'cloth');for(const sg of[1,-1])p.seg(castCS(d,sg*.25,d.tor*.99,1.0),castCS(d,sg*.72,d.tor*.86,1.06),.018,.03,cc);
  p.a(new THREE.TorusGeometry(1,.16,8,26),cc,castM([0,d.tor*.985,-.004],[CAST_PI/2,0,0],[d.nr*1.45,d.nr*1.35,d.nr*1.2]));}
 if(T.hood)p.a(new THREE.TorusGeometry(1,.42,10,26,CAST_PI*1.25),topM,castM([0,d.tor*.98,-d.nr*.5],[CAST_PI/2,0,-CAST_PI*.125-CAST_PI/2],[d.nr*1.9,d.nr*1.7,d.nr*1.5]));
 if(T.pocket)p.a(castLath(castChestPts(d,1.03,d.tor*.08,d.tor*.34).slice(1,-1),10,-.55,1.1),castMat(T.pocket,T.mk||'cloth'),castM([0,0,0],[0,0,0],[1,1,d.cd]));
 if(T.stripes)for(const y of T.stripes.y)p.a(castLath(castChestPts(d,1.035,y*d.tor,y*d.tor+.03).slice(1,-1),32,T.stripes.gap??0,2*CAST_PI-2*(T.stripes.gap??0)),castMat(T.stripes.c,T.stripes.mk||'gloss'),castM([0,0,0],[0,0,0],[1,1,d.cd]));
 // neck
 p.seg([0,d.tor*.9,0],[0,d.tor+d.nk+.02,.004],d.nr,d.nr*.96,sk);
 c.F.chest=p.done(B.chest,ink);
 // arms: shoulder ball + upper arm + forearm (rounded joints, no gaps at any bend)
 const sl=T.sl||'long',slM=castMat(T.slc??T.c??0x3070c0,T.slMk||T.mk||'cloth',T.tx?CAST_TX[T.tx]:null);
 for(const s of 'LR'){const k=s==='L'?1:-1;p=new CAST_P();
  p.sph(d.ru[0]*1.14,sl==='none'?sk:slM,[0,.004,0],[1,1.02,1]);c.F['dl'+s]=p.done(B['sh'+s],ink*.9);
  p=new CAST_P();p.a(castCapG(d.ru[0],d.ru[1],d.au),sl==='long'?slM:sk,null);
  if(sl==='short')p.a(castCapG(d.ru[0]*1.32,d.ru[0]*1.28,d.au*.5),slM,null);
  c.F['ua'+s]=p.done(B['ua'+s],ink*.85);
  p=new CAST_P();p.a(castCapG(d.ru[1]*.97,d.rf[1],d.al),sl==='long'?slM:sk,null);
  if(sl==='long'&&T.cuff!==false)p.a(new THREE.TorusGeometry(1,.3,8,20),castMat(T.cuffC??T.slc??T.c,T.slMk||'cloth'),castM([0,-d.al+.012,0],[CAST_PI/2,0,0],d.rf[1]*1.05));
  c.F['fa'+s]=p.done(B['fa'+s],ink*.8);
  // legs
  p=new CAST_P();p.a(castCapG(d.rt[0],d.rt[1],d.th),Bo.kind==='shorts'?botM:legM,null);
  if(Bo.kind==='shorts')p.a(castCapG(d.rt[0]*1.04,d.rt[1]*1.18,d.th*.55),botM,null);
  c.F['th'+s]=p.done(B['th'+s],ink);
  p=new CAST_P();const shinM=Bo.kind==='shorts'?(Bo.legs?castMat(Bo.legs):sk):legM;p.a(castCapG(d.rt[1]*.98,d.rs[1],d.sh),shinM,null);
  if(Bo.cuff)p.a(new THREE.TorusGeometry(1,.32,8,20),castMat(Bo.cuff,'cloth',Bo.tx?CAST_TX[Bo.tx]:null),castM([0,-d.sh*.72,0],[CAST_PI/2,0,0],d.rs[1]*1.35));
  c.F['sn'+s]=p.done(B['sn'+s],ink*.9);}
}
// ---------- shoes: rounded toe, sole, heel ----------
function castBuildShoe(c,s){const D=c.D,d=c.d,S=D.shoe||{},F=c.B['ft'+s],p=new CAST_P();const kind=S.kind||'shoe';
 const up=castMat(S.c??0x3a2a22,S.mk||(kind==='sneaker'?'cloth':kind==='boot'?'leather':'gloss')),so=castMat(S.sole??(kind==='sneaker'?0xf2f2f2:0x2a1d16),'rubber');
 const an=d.an,fl=d.fl,fw=d.fw*(S.w||1),hz=-fl*.24,tz=fl*.76,sh=kind==='sneaker'?.022:kind==='boot'||kind==='astro'?.02:.013;
 // sole: flattened capsule along z (rounded toe & heel outline)
 p.a(castCapG(fw*.5,fw*.5,fl-fw,14),so,castM([0,-an+sh*.5,hz+fw*.5],[-CAST_PI/2,0,0],[1,1,sh/fw]),true);
 // upper: toe box + heel cup + ankle
 const th=kind==='heel'?.035:kind==='clog'?.06:.052;
 p.sph(1,up,[0,-an+sh+th*.5,fl*.4],[fw*.52,th*.62,fl*.4]);
 p.sph(1,up,[0,-an+sh+th*.62,-fl*.02],[fw*.5,th*.85,fl*.27]);
 p.seg([0,-an+sh+th*.7,-fl*.05],[0,0,0],d.rs[1]*1.08,d.rs[1]*1.04,up);
 if(kind==='heel'){p.seg([0,-an+.022,hz+.025],[0,-an,hz+.022],.014,.011,so);}
 if(kind==='sneaker'){p.sph(1,castMat(S.stripe??0x2060e0,'plastic'),[0,-an+sh+th*.45,fl*.17],[fw*.53,th*.25,fl*.2]);
  p.sph(1,so,[0,-an+sh+th*.25,fl*.62],[fw*.5,th*.42,fl*.14]);}
 if(S.laces||kind==='boot'||kind==='sneaker'){const lm=castMat(S.laces??0xf4efe6,'cloth');for(let i=0;i<3;i++){const z=fl*(.06+.1*i),y=-an+sh+th*(1.05-i*.18);p.seg([-fw*.3,y,z],[fw*.3,y,z],.0055,.0055,lm,false);}}
 if(S.toe)p.sph(1,castMat(S.toe,'metal'),[0,-an+sh+th*.5,fl*.5],[fw*.5,th*.6,fl*.3]);
 p.done(F,.007*(d.hr/.21));
 // boot shaft / spat on the shin
 if(kind==='boot'||kind==='astro'||S.shaft){const q=new CAST_P(),L=(S.shaft??(kind==='astro'?.5:.32))*d.sh;q.a(castCapG(d.rs[1]*1.38,d.rs[1]*1.4,L),up,castM([0,-d.sh+L,0]));
  if(S.cuffC)q.a(new THREE.TorusGeometry(1,.22,8,20),castMat(S.cuffC),castM([0,-d.sh+L+.005,0],[CAST_PI/2,0,0],d.rs[1]*1.42));q.done(c.B['sn'+s],.0075);}
}
// ---------- hands: palm + thumb + 3 two-segment fingers (open, fist, point, grip) ----------
function castBuildHand(c,s){const D=c.D,d=c.d,H=c.B['hd'+s],k=s==='L'?1:-1,hm=D.glove?castMat(D.glove,D.gloveMk||'leather'):c.M.sk;
 const pl=d.pl,pw=d.pw,pd=d.pd,fr=d.fr,f1=d.hl*.3,f2=d.hl*.24,ink=.0055*(d.hr/.21);
 let p=new CAST_P();p.sph(1,hm,[0,-pl*.5,0],[pw*.5,pl*.62,pd*.5]);p.seg([0,.01,0],[0,-pl*.4,0],d.rf[1]*.95,pd*.45,hm);
 if(D.glove&&D.cuffG!==false)p.a(new THREE.TorusGeometry(1,.3,8,20),castMat(D.cuffG??D.glove,D.gloveMk||'leather'),castM([0,-.004,0],[CAST_PI/2,0,0],[d.rf[1]*1.25,d.rf[1]*1.25,d.rf[1]*1.4]));
 p.done(H,ink);
 const F=[];// fingers: index (thumb side) .. ring ; thumb side is -x for R, +x for L
 for(let i=0;i<3;i++){const x=-k*(i-1)*pw*.3;const a=G(H,[x,-pl*.92,0]);const b=G(a,[0,-f1,0]);const ln=i===1?1:i===0?.96:.88;
  let q=new CAST_P();q.a(castCapG(fr,fr*.95,f1*ln),hm);q.done(a,ink*.8);q=new CAST_P();q.a(castCapG(fr*.95,fr*.9,f2*ln),hm);q.done(b,ink*.8);b.position.y=-f1*ln;F.push([a,b]);}
 const ta=G(H,[k*pw*.42,-pl*.3,pd*.18]);const tb=G(ta,[0,-f1*.85,0]);let q=new CAST_P();q.a(castCapG(fr*1.12,fr*1.05,f1*.85),hm);q.done(ta,ink*.8);q=new CAST_P();q.a(castCapG(fr*1.05,fr*.95,f2*.95),hm);q.done(tb,ink*.8);
 c['fing'+s]={F,ta,tb,k};
 // grip anchor (props): +y = thumb direction, +z = finger direction
 const an=G(H,[0,-pl*.98,pd*.5+fr*1.1]);an.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(CAST_V(0,0,-k),CAST_V(k,0,0),CAST_V(0,-1,0)));
 c.B['grip'+s]=an;}
function castHandShape(c,s,h){const f=c['fing'+s];if(!f)return;h=castHS(h);const k=f.k;
 f.F.forEach(([a,b],i)=>{const cu=i===0?h.ix:h.c;a.rotation.set(-cu*1.45,0,-k*(i-1)*h.sp*.22);b.rotation.set(-cu*1.55,0,0);});
 const ti=h.ti;f.ta.rotation.set(-.35-ti*.55,0,k*(.75-ti*1.05));f.tb.rotation.set(-ti*.9,0,-k*ti*.35);}
// ---------- head: face decal, 3D eyes with lids, nose, ears ----------
function castBuildHead(c){const D=c.D,d=c.d,H=c.B.head,hr=d.hr,sk=c.M.sk;const hc=[0,hr*.9,0];c.hc=hc;
 const ink=.0085*(hr/.21);let p=new CAST_P();p.sph(hr,sk,hc,[1,D.headY||1,D.headZ||.98]);
 if(D.jaw)p.sph(hr*.78,sk,[0,hc[1]-hr*.35,hr*.1],[D.jaw,.7,.85]);
 if(!D.noEars)for(const k of[1,-1])p.sph(1,sk,[k*hr*.97,hc[1]-hr*.06,-hr*.04],[hr*.14,hr*.24,hr*.17]);
 // nose: rosier than the skin and clearly forward of the face so it reads from every angle (beards: a bit higher and bigger, above the moustache)
 {const bd=(D.acc||[]).some(a=>a[0]==='beard'),ns=(D.nose||1)*(bd?1.25:1.08),ny=D.noseY??(bd?-.12:-.17),nc=new THREE.Color(D.skin).lerp(new THREE.Color(0xd8604a),.22).multiplyScalar(.97);
  p.sph(1,castMat(nc.getHex(),'skin'),[0,hc[1]+hr*ny,hr*(D.headZ||.98)*.99+hr*.015*ns],[hr*.11*ns,hr*.095*ns,hr*.095*ns]);}
 c.F.head=p.done(H,ink);
 // face decal (brows, mouth, blush, tears) painted on a canvas wrapped on the face
 const cv=document.createElement('canvas');cv.width=cv.height=512;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;
 const fm=new THREE.MeshStandardMaterial({map:tx,transparent:true,roughness:.5,envMap:ENV,envMapIntensity:.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 const fg=new THREE.SphereGeometry(hr*1.004,48,36,CAST_PI/2-.9,1.8,CAST_PI*.25,CAST_PI*.5);const fmsh=new THREE.Mesh(fg,fm);fmsh.position.set(...hc);fmsh.scale.set(1,D.headY||1,D.headZ||.98);fmsh.renderOrder=2;H.add(fmsh);
 c.fcv=cv;c.fctx=cv.getContext('2d');c.ftx=tx;
 // eyes
 c.eyes=[];const es=D.eye||1,ey=D.eyeY??-.03,ex=D.eyeX??.36;
 const ew=hr*.165*es,eh=hr*.215*es,ed=hr*.12*es;const iris=castMat(D.eyeC??0x4a2e1c,'eye'),pup=castMat(0x0c0806,'eye'),wht=castMat(0xffffff,'eye'),hl=new THREE.MeshBasicMaterial({color:0xffffff});
 const lidM=castMat(D.lid??D.skin,'skin'),eink=CAST_ink(.07);
 const heartG=(()=>{const sh=new THREE.Shape();sh.moveTo(0,-.55);sh.bezierCurveTo(-.15,-.35,-.75,-.1,-.6,.28);sh.bezierCurveTo(-.45,.62,-.05,.55,0,.22);sh.bezierCurveTo(.05,.55,.45,.62,.6,.28);sh.bezierCurveTo(.75,-.1,.15,-.35,0,-.55);return new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2,curveSegments:10});})();
 for(const k of[1,-1]){if(D.patch&&k===-1){c.eyes.push(null);continue;}
  const yaw=k*ex,dir=CAST_V(Math.sin(yaw)*Math.cos(ey),Math.sin(ey),Math.cos(yaw)*Math.cos(ey));const E=G(H);E.position.set(hc[0],hc[1],hc[2]).addScaledVector(dir,hr*.9);E.quaternion.setFromUnitVectors(CAST_V(0,0,1),dir);
  const S=G(E);S.scale.set(ew,eh,ed);// scaled eye space
  const wm=new THREE.Mesh(CAST_SPH,wht);S.add(wm);const wi=new THREE.Mesh(CAST_SPH,eink);S.add(wi);
  const gz=G(S);const ir=new THREE.Mesh(new THREE.SphereGeometry(1.025,24,10,0,2*CAST_PI,0,.62),iris);ir.rotation.x=CAST_PI/2;gz.add(ir);
  const pu=new THREE.Mesh(new THREE.SphereGeometry(1.035,20,8,0,2*CAST_PI,0,.36),pup);pu.rotation.x=CAST_PI/2;gz.add(pu);
  const h1=new THREE.Mesh(CAST_SPHL,hl);h1.scale.set(.2,.17,.1);h1.position.set(k*.12+.18,.32,.97);gz.add(h1);const h2=new THREE.Mesh(CAST_SPHL,hl);h2.scale.set(.09,.08,.06);h2.position.set(-.2,-.28,.99);gz.add(h2);
  const ht=new THREE.Mesh(heartG,castMat(0xe8306a,'gloss'));ht.scale.set(.8,.8,.5);ht.position.set(0,0,.98);ht.visible=false;gz.add(ht);
  const lp=G(S);const lu=new THREE.Mesh(new THREE.SphereGeometry(1.09,24,12,0,2*CAST_PI,0,CAST_PI/2),lidM);const lui=new THREE.Mesh(lu.geometry,eink);lu.add(lui);lp.add(lu);
  const ll=new THREE.Mesh(new THREE.SphereGeometry(1.075,24,12,0,2*CAST_PI,CAST_PI/2,CAST_PI/2),lidM);const lli=new THREE.Mesh(ll.geometry,eink);ll.add(lli);lp.add(ll);
  if(D.lash)for(let i=0;i<3;i++){const m=new THREE.Mesh(CAST_SPHL,castMat(0x1a120e,'dark'));m.scale.set(.09,.28,.06);m.position.set(k*(.55+i*.14),.62-i*.08,.75-i*.12);m.rotation.z=-k*(.6+i*.25);lu.add(m);}
  c.eyes.push({E,S,gz,ir,pu,ht,lp,lu,ll,k});}
 castHair(c);if(D.hat){const hh=c.B.head;c.B.hat=G(hh);c.B.head=c.B.hat;(CAST_HAT[D.hat.s]||(()=>{}))(c,D.hat);c.B.head=hh;}}
// head-space point: yaw (+ = char's left), pitch, radius factor
const castHP=(c,yaw,pitch,rr=1)=>{const hr=c.d.hr,h=c.hc;return [h[0]+Math.sin(yaw)*Math.cos(pitch)*hr*rr,h[1]+Math.sin(pitch)*hr*rr*(c.D.headY||1),h[2]+Math.cos(yaw)*Math.cos(pitch)*hr*rr*(c.D.headZ||.98)];};
// ---------- face painting ----------
function castDrawFace(c,F,t){const x=c.fctx,S=512,D=c.D;const ey=D.eyeY??-.03,ex=D.eyeX??.36;
 const X=yaw=>(yaw+.9)/1.8*S,Y=pitch=>((CAST_PI/2-pitch)-CAST_PI*.25)/(CAST_PI*.5)*S;
 let mo=F.mo;if(F.talk){const n=Math.sin(t*15.3)*.5+Math.sin(t*9.1+1.3)*.35+Math.sin(t*4.3)*.25;mo=Math.max(mo,cl(.08+n*.6,0,.75)*(F.talkAmt??1));}
 if(F.open!==undefined)mo=F.open;
 const key=[F.bL,F.bR,F.bA,mo,F.mw,F.mc,F.ma,F.mt,F.mg,F.mv,F.bl,F.tr,F.sw].map(v=>Math.round((v||0)*40)).join(',');if(key===c._key)return;c._key=key;
 x.clearRect(0,0,S,S);
 // blush
 if(F.bl>.01)for(const k of[1,-1]){const cx=X(k*(ex+.12)),cy=Y(ey-.27),r=S*.085;const gr=x.createRadialGradient(cx,cy,0,cx,cy,r);const a=Math.min(.75,.32*F.bl)*(D.blushK??1);gr.addColorStop(0,`rgba(255,95,110,${a})`);gr.addColorStop(1,'rgba(255,95,110,0)');x.fillStyle=gr;x.beginPath();x.ellipse(cx,cy,r*1.25,r*.8,0,0,2*CAST_PI);x.fill();}
 // brows
 const bc='#'+new THREE.Color(D.browC??0x3a2416).getHexString(),bw=(D.browW||1)*15;x.strokeStyle=bc;x.lineCap='round';x.lineWidth=bw;
 for(const k of[1,-1]){const raise=(k===1?F.bL:F.bR)||0;const cx=X(k*(ex+.015)),cy=Y(ey+.36+(D.browY||0))-raise*20;const half=S*.07*(D.browL||1);
  const inX=cx-k*half,outX=cx+k*half;const inY=cy-F.bA*15,outY=cy+F.bA*4+Math.max(0,-F.bA)*3;
  x.beginPath();x.moveTo(outX,outY);x.quadraticCurveTo(cx,cy-10-(D.browArc??4)+F.bA*2,inX,inY);x.stroke();
  if(D.bushy){x.lineWidth=bw*.55;x.beginPath();x.moveTo(outX+k*6,outY+6);x.quadraticCurveTo(cx,cy-2,inX-k*2,inY+7);x.stroke();x.lineWidth=bw;}}
 // tears
 if(F.tr>.01){x.fillStyle=`rgba(120,190,255,${.8*F.tr})`;for(const k of[1,-1]){const cx=X(k*(ex-.02)),cy=Y(ey-.18);x.beginPath();x.moveTo(cx-7,cy);x.quadraticCurveTo(cx-10,cy+60,cx,cy+95);x.quadraticCurveTo(cx+10,cy+60,cx+7,cy);x.fill();}}
 if(F.sw>.01){x.fillStyle=`rgba(140,205,255,${.9*F.sw})`;x.strokeStyle=`rgba(40,80,140,${.8*F.sw})`;x.lineWidth=3;const cx=X(.78),cy=Y(.42);x.beginPath();x.moveTo(cx,cy-26);x.quadraticCurveTo(cx+17,cy+2,cx,cy+12);x.quadraticCurveTo(cx-17,cy+2,cx,cy-26);x.fill();x.stroke();}
 // mouth
 const mx=S/2+(F.ma||0)*26,my=Y(-.39+(D.mouthY||0)),W=F.mw*S*.29*(D.mouthW||1),cU=F.mc;const asym=(F.ma||0)*18;
 const Lc=[mx-W/2,my-cU*20-asym],Rc=[mx+W/2,my-cU*20+asym*.3];const up=my+cU*18-mo*18*(1-Math.max(0,cU)*.7),lo=my+cU*19+mo*80;
 const wv=F.mv||0,curve=(a,b,cy,n=16)=>{const P=[];for(let i=0;i<=n;i++){const u=i/n,q=1-u;const px=q*q*a[0]+2*q*u*mx+u*u*b[0],py=q*q*a[1]+2*q*u*cy+u*u*b[1]+Math.sin(u*CAST_PI*4)*wv*5*Math.sin(u*CAST_PI);P.push([px,py]);}return P;};
 const U=curve(Lc,Rc,up),Lo=curve(Rc,Lc,lo);x.lineJoin='round';
 if(mo<.05){x.strokeStyle='#3a1410';x.lineWidth=10;x.beginPath();U.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke();}
 else{x.beginPath();U.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));Lo.forEach(q=>x.lineTo(...q));x.closePath();x.fillStyle='#5e1a1e';x.fill();
  x.save();x.clip();if(F.mt>.5){x.fillStyle='#fffdf6';x.beginPath();U.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));for(let i=U.length-1;i>=0;i--)x.lineTo(U[i][0],U[i][1]+13+mo*8);x.closePath();x.fill();}
  if(F.mg>.1&&mo>.15){x.fillStyle='#f0767e';x.beginPath();x.ellipse(mx,lo-mo*18+10,W*.3,mo*30+8,0,0,2*CAST_PI);x.fill();}x.restore();
  x.strokeStyle='#3a1410';x.lineWidth=8;x.beginPath();U.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));Lo.forEach(q=>x.lineTo(...q));x.closePath();x.stroke();}
 if(D.freckles){x.fillStyle='rgba(150,80,40,.5)';for(const k of[1,-1])for(let i=0;i<5;i++){x.beginPath();x.arc(X(k*(.25+.05*(i%3))),Y(ey-.2-.04*(i>>1))+i*2,3.2,0,2*CAST_PI);x.fill();}}
 c.ftx.needsUpdate=true;}
function castApplyFace(c,t){const F=c._fx,o=c._fxo;
 const blinkP=fr((t+(c._bo||0))/3.7),blink=o.blink===false?0:(blinkP<.045?Math.sin(blinkP/.045*CAST_PI):0);
 for(const e of c.eyes){if(!e)continue;const k=e.k;let lu=Math.max(F.lu,blink),ll=F.ll;if(lu+ll>1.15)ll=1.15-lu;
  e.lp.rotation.z=k*F.lt*.45;e.lu.rotation.x=lerp(-1.35,.62,lu);e.ll.rotation.x=lerp(1.35,-.55,ll);
  const ps=F.ps??1;const pi=lerp(1,ps,.6);e.pu.scale.set(ps*(e.pu.userData.sx||1),1,ps*(e.pu.userData.sz||1));e.ir.scale.set(pi,1,pi);
  const love=F.ht>.5;e.ht.visible=love;e.pu.visible=!love;e.ir.visible=!love;}
 if(c.fctx)castDrawFace(c,{...F,talk:o.talk||c._talk,open:o.open,talkAmt:o.talkAmt},t);}
// gaze: world point or look offsets
function castGaze(c,pt){for(const e of c.eyes){if(!e)continue;let yaw=0,pit=0;
  if(pt){const L=e.S.worldToLocal(pt.clone());L.multiply(e.S.scale);yaw=Math.atan2(L.x,L.z);pit=-Math.atan2(L.y,Math.hypot(L.x,L.z));}
  else if(c._fx.look){yaw=c._fx.look[0];pit=-c._fx.look[1];}
  e.gz.rotation.set(cl(pit,-.42,.42),cl(yaw,-.55,.55),0,'YXZ');}}
// ---------- hair & hats ----------
function castCap(c,p,m,o={}){const hr=c.d.hr,hc=c.hc,r=hr*(o.r??1.07);const g=new THREE.SphereGeometry(1,34,20,0,2*CAST_PI,0,o.th??1.66);p.a(g,m,castM([hc[0],hc[1]+(o.dy??0)*hr,hc[2]+(o.dz??0)*hr],[o.tilt??-.55,0,0],[r*(o.sx??1),r*(o.sy??1),r*(o.sz??1)*(c.D.headZ||.98)]));}
// hair textures: colour streaks along the strands (texture v) + a normal map of fine strand ridges (specular shimmer, also on black hair)
CAST_TX.hairC=ctex(256,256,(x,w,h)=>{let sd=29;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.lineCap='round';
 for(let i=0;i<300;i++){const px=r()*w,py=r()*h*1.2-h*.2,L=50+r()*150,dk=r()<.6;x.strokeStyle=dk?`rgba(0,0,0,${.07+r()*.17})`:`rgba(255,255,255,${.12+r()*.25})`;x.lineWidth=1+r()*2.4;
  for(const ox of[-w,0,w]){x.beginPath();x.moveTo(px+ox,py);x.bezierCurveTo(px+ox+(r()-.5)*8,py+L*.33,px+ox+(r()-.5)*8,py+L*.66,px+ox+(r()-.5)*6,py+L);x.stroke();}}},[7,2]);
CAST_TX.hairN=(()=>{const W=256,H=64,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),im=x.createImageData(W,H);let sd=5;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const F=[];for(let i=0;i<16;i++)F.push([3+Math.floor(r()*44),r()*6.28,1/(1+i*.25),Math.floor(r()*3)]);const hgt=(i,j)=>{let v=0;for(const f of F)v+=f[2]*Math.sin(f[0]*(i/W*6.2832)+f[1]+.6*Math.sin(f[3]*j/H*6.2832+f[1]));return v;};
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const dh=(hgt(i+1,j)-hgt(i-1,j))*.09;const l=Math.hypot(dh,1),k=(j*W+i)*4;im.data[k]=(-dh/l*.5+.5)*255;im.data[k+1]=128;im.data[k+2]=(1/l*.5+.5)*255;im.data[k+3]=255;}
 x.putImageData(im,0,0);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(7,2);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;return t;})();
CAST_TX.curl=ctex(128,128,(x,w,h)=>{let sd=41;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.lineCap='round';
 for(let i=0;i<260;i++){const px=r()*w,py=r()*h,rr=2+r()*4;x.strokeStyle=r()<.6?`rgba(0,0,0,${.12+r()*.2})`:`rgba(255,255,255,${.2+r()*.3})`;x.lineWidth=1+r()*1.5;x.beginPath();x.arc(px,py,rr,r()*6,r()*6+3.5);x.stroke();}},[9,6]);
function castHairMat(col,map){const k='hair|'+col+'|'+(map?map.uuid:'');if(CAST_MC[k])return CAST_MC[k];
 const lum=new THREE.Color(col).getHSL({}).l;return CAST_MC[k]=new THREE.MeshStandardMaterial({color:col,roughness:.4,metalness:0,envMap:ENV,envMapIntensity:lum<.12?.45:.75,map:map||CAST_TX.hairC,normalMap:CAST_TX.hairN,normalScale:new THREE.Vector2(.9,.9)});}
const castDirV=(yaw,pit)=>CAST_V(Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit));
// smooth piecewise table over |yaw|
const castTab=T=>a=>{if(a<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(a<=T[i][0]){const u=(a-T[i-1][0])/(T[i][0]-T[i-1][0]);return lerp(T[i-1][1],T[i][1],ez(u));}return T[T.length-1][1];};
// one hair shell grown out of the scalp. Its sphere pole sits on the crown, so the strand texture and the locks radiate from the crown like real hair.
// o: C crown [yaw,pit], N locks, T thickness (x hr), hl(|yaw|) hairline pitch (hair above it), hi() optional upper edge, sc lock-tip scallop (rad),
//    ew edge width, part [yaw,pit] point the parting runs through (from the crown), vol(a,yaw,pit,w) extra thickness factor, mask(a,yaw,pit)
function castHairShell(c,p,m,o){const hr=c.d.hr,cd=castDirV(...o.C),Wd=o.seg||140,Hd=o.segH||84;const g=new THREE.SphereGeometry(1,Wd,Hd),P=g.attributes.position;
 const q=new THREE.Quaternion().setFromUnitVectors(CAST_V(0,1,0),cd),qi=q.clone().invert(),v=CAST_V();
 let pP=null;if(o.part){const t=castDirV(...o.part).applyQuaternion(qi);pP=Math.atan2(t.z,-t.x);}
 for(let i=0;i<P.count;i++){v.set(P.getX(i),P.getY(i),P.getZ(i));const w=Math.acos(cl(v.y,-1,1)),phi=Math.atan2(v.z,-v.x);v.applyQuaternion(q);
  const yaw=Math.atan2(v.x,v.z),pit=Math.asin(cl(v.y,-1,1)),a=Math.abs(yaw);
  const sh=Math.pow(.5+.5*Math.cos(phi*o.N+(o.tw||0)*w+.7*Math.sin(phi*3)),.8);
  const b=o.hl(a,yaw)-o.sc*sh;let mk=ez(cl((pit-b)/o.ew));if(o.hi)mk*=ez(cl((o.hi(a,yaw)+o.sc*sh*.6-pit)/o.ew));if(o.mask)mk*=o.mask(a,yaw,pit);
  let gr=0;if(pP!==null){const dp=Math.abs(((phi-pP)%(2*CAST_PI)+3*CAST_PI)%(2*CAST_PI)-CAST_PI)*Math.sin(w);gr=Math.exp(-((dp/.045)**2))*ez(cl((w-.12)/.15));}
  const th=hr*o.T*(1+(o.vol?o.vol(a,yaw,pit,w):0))*(.58+.42*sh)*(1-.7*gr)*(.4+.6*mk);
  P.setXYZ(i,...castSurf(c,yaw,pit,lerp(-hr*.045,th,mk)));}
 g.computeVertexNormals();const N=g.attributes.normal,row=Wd+1,avg=ids=>{const s=CAST_V();for(const j of ids)s.add(CAST_V(N.getX(j),N.getY(j),N.getZ(j)));s.normalize();for(const j of ids)N.setXYZ(j,s.x,s.y,s.z);};
 for(let iy=0;iy<=Hd;iy++)avg([iy*row,iy*row+Wd]);avg([...Array(row).keys()]);avg([...Array(row).keys()].map(j=>Hd*row+j));
 p.a(g,m,null);}
// a tapered lock through points (head space): chain of tapered capsules, radius r0 -> r1
function castLock(p,m,pts,r0,r1){for(let i=0;i<pts.length-1;i++)p.seg(pts[i],pts[i+1],lerp(r0,r1,i/(pts.length-1)),lerp(r0,r1,(i+1)/(pts.length-1)),m);}
function castHair(c){const D=c.D,H=D.hair;if(!H||H.s==='none')return;const hm=castHairMat(H.c),p=new CAST_P(),hr=c.d.hr,hc=c.hc,s=H.s,hat=!!D.hat;
 const P=(yaw,pit,rr)=>castHP(c,yaw,pit,rr),V=(a)=>CAST_V(...a),top=(a,y,pt)=>ez(cl(pt/.9));
 const capHL=castTab([[0,.56],[.5,.52],[.9,.38],[1.15,.1],[1.28,-.14],[1.38,.2],[1.66,.2],[1.85,-.06],[2.4,-.4],[3.15,-.48]]);
 if(s==='cap')castHairShell(c,p,hm,{C:[CAST_PI,1.0],part:[.45,.8],N:30,T:hat?.06:.085,sc:.075,ew:.05,hl:capHL,vol:hat?null:(a,y,pt)=>.55*top(a,y,pt)});
 if(s==='swoop'){castHairShell(c,p,hm,{C:[CAST_PI,.95],part:[-.55,.8],N:28,T:.09,sc:.07,ew:.05,hl:castTab([[0,.6],[.5,.55],[.9,.38],[1.15,.1],[1.28,-.14],[1.38,.2],[1.66,.2],[1.85,-.06],[2.4,-.4],[3.15,-.48]]),
   vol:(a,y,pt)=>.5*top(a,y,pt)+1.5*Math.exp(-(((y-.2)/.6)**2)-(((pt-.66)/.3)**2))});
  for(let i=0;i<5;i++){const u=i/4,y0=-.5+u*.8;castLock(p,hm,[P(y0,.92,1.08),P(y0+.32,.78,1.22),P(y0+.62,.6,1.2)],hr*.17,hr*.035);}}
 if(s==='bob'){castHairShell(c,p,hm,{C:[CAST_PI,1.15],part:[.38,.9],N:30,T:.085,sc:.12,ew:.05,hl:castTab([[0,.43],[.72,.41],[.88,.3],[.98,-.15],[1.08,-.6],[3.15,-.64]]),
   vol:(a,y,pt)=>.35*top(a,y,pt)+.4*ez(cl((pt-.3)/.2))*ez(cl((.9-a)/.2))+1.5*ez(cl(-pt/.6))});}
 if(s==='long'){castHairShell(c,p,hm,{C:[CAST_PI,1.1],part:[.5,.85],N:30,T:.08,sc:.1,ew:.05,hl:castTab([[0,.55],[.4,.5],[.8,.32],[1.05,.1],[1.25,.16],[1.62,.16],[1.78,-.8],[3.15,-.85]]),
   vol:(a,y,pt)=>.35*top(a,y,pt)+.5*ez(cl(-pt/.6))});
  const bz=-(c.d.cr*c.d.cd*.92+.01);for(let i=0;i<7;i++){const yw=CAST_PI+(i-3)*.27,A=P(yw,-.25,1.0),x0=A[0];
   const ln=[.92,1.04,.97,1.06,.95,1.02,.9][i];castLock(p,hm,[A,[x0*1.05,hc[1]-hr*.95,A[2]*1.04],[x0*1.12,hc[1]-hr*1.6*ln,bz-hr*.13],[x0*1.15+(i-3)*hr*.03,hc[1]-hr*2.15*ln,bz-hr*.07]],hr*.3,hr*.09);}}
 if(s==='pigtails'){castHairShell(c,p,hm,{C:[CAST_PI,.95],part:[0,.95],N:26,T:.055,sc:.05,ew:.05,hl:castTab([[0,.58],[.6,.52],[1.0,.36],[1.22,.06],[1.33,-.12],[1.42,.22],[1.66,.22],[1.9,-.1],[2.5,-.35],[3.15,-.4]]),vol:(a,y,pt)=>.15*top(a,y,pt)});
  const tm=castMat(H.tie??0xff4fa0,'plastic');for(const k of[1,-1]){const T=V(P(k*1.72,.42,1.02)),out=V(P(k*1.72,.42,1)).sub(V(hc)).normalize(),b=T.clone().addScaledVector(out,hr*.1);
   p.a(new THREE.TorusGeometry(1,.42,10,22),tm,castM(T.clone().addScaledVector(out,hr*.07).toArray(),[0,0,0],hr*.13).multiply(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(CAST_V(0,0,1),out))));
   for(const dz of[-1,1])p.sph(hr*.085,tm,T.clone().addScaledVector(out,hr*.08).add(CAST_V(0,hr*.13,dz*hr*.07)).toArray());
   p.sph(hr*.19,hm,b.clone().addScaledVector(out,hr*.08).toArray(),[1,1.1,1.05]);
   for(const[dz,ln,dx]of[[-.16,.9,.0],[-.06,1.05,.05],[.06,1.1,.02],[.16,.92,-.02],[0,.8,.12]]){castLock(p,hm,[b.clone().addScaledVector(out,hr*.06).toArray(),[b.x+k*hr*(.24+dx),b.y-hr*.2,b.z+dz*hr],[b.x+k*hr*(.34+dx),b.y-hr*.58*ln,b.z+dz*hr*1.25],[b.x+k*hr*(.36+dx),b.y-hr*.95*ln,b.z+dz*hr*1.35],[b.x+k*hr*(.3+dx),b.y-hr*1.2*ln,b.z+dz*hr*1.2]],hr*.15,hr*.02);}}}
 if(s==='puff'){castHairShell(c,p,hm,{C:[CAST_PI,.8],N:36,T:.045,sc:.03,ew:.05,hl:castTab([[0,.58],[.9,.4],[1.2,.1],[1.33,-.1],[1.43,.18],[1.7,.18],[1.95,-.1],[2.5,-.3],[3.15,-.35]])});
  const g=new THREE.SphereGeometry(1,72,48),Q=g.attributes.position;for(let i=0;i<Q.count;i++){const x=Q.getX(i),y=Q.getY(i),z=Q.getZ(i);const n=.045*Math.sin(17*x+3)*Math.sin(19*y+1)*Math.sin(15*z+2)+.03*Math.sin(29*x+5*y)*Math.sin(31*z-7*y)+.02*Math.sin(41*y+11*x);Q.setXYZ(i,x*(1+n),y*(1+n),z*(1+n));}
  g.computeVertexNormals();p.a(g,castHairMat(H.c,CAST_TX.curl),castM([0,hc[1]+hr*.78,-hr*.45],[0,0,0],[hr*1.3*1.1,hr*1.3*.92,hr*1.3]));}
 if(s==='bun'||s==='lowbun'){const C=s==='bun'?[CAST_PI,.95]:[CAST_PI,.12];castHairShell(c,p,hm,{C,N:24,T:hat?.05:.065,sc:.045,ew:.05,hl:castTab([[0,.56],[.9,.38],[1.2,.18],[1.4,.22],[1.7,.2],[1.95,-.05],[2.5,-.3],[3.15,-.36]]),
   vol:(a,y,pt,w)=>(hat?0:.25*top(a,y,pt))+(s==='bun'?.35*Math.sin(w*13):0)});
  const ax=castDirV(...C),ctr=V(hc).addScaledVector(ax,hr*(s==='bun'?1.02:1.0)),u1=CAST_V(0,1,0).cross(ax).normalize(),u2=ax.clone().cross(u1).normalize(),R0=hr*(s==='bun'?.34:.27),pts=[];
  for(let i=0;i<=60;i++){const t=i/60,an=t*2*CAST_PI*2.3,r=R0*(1-.72*t);pts.push(ctr.clone().addScaledVector(u1,Math.cos(an)*r).addScaledVector(u2,Math.sin(an)*r).addScaledVector(ax,hr*(.06+.1*t)));}
  p.a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),180,hr*(s==='bun'?.13:.1),10,false),hm,null);p.sph(R0*.75,hm,ctr.clone().addScaledVector(ax,hr*.02).toArray(),[1,1,.6]);}
 if(s==='bald'){castHairShell(c,p,hm,{C:[0,CAST_PI/2],N:20,T:.1,sc:.07,ew:.06,hl:castTab([[0,0],[1.25,-.1],[1.6,-.2],[2.2,-.28],[3.15,-.3]]),hi:castTab([[0,.2],[1.4,.3],[2.0,.36],[3.15,.34]]),
   mask:(a)=>ez(cl((a-1.12)/.15))});
  for(const k of[1,-1])for(let i=0;i<3;i++){const y0=k*(1.45+i*.22);castLock(p,hm,[P(y0,.22,1.06),P(y0+k*.08,.33,1.2),P(y0+k*.18,.36,1.3)],hr*.09,hr*.02);}}
 p.done(c.B.head,.008*(hr/.21));}
const CAST_HAT={
 aviator(c,o){const hr=c.d.hr,hc=c.hc,p=new CAST_P(),m=castMat(o.c??0x7a4a2a,'leather'),P=(y,pi,rr)=>castHP(c,y,pi,rr);
  castCap(c,p,m,{th:1.6,tilt:-.48,r:1.1});
  for(const k of[1,-1])p.sph(1,m,P(k*1.5,-.32,1.0),[hr*.2,hr*.42,hr*.33],[0,k*1.5,0]);
  // goggles on the forehead
  const gm=castMat(o.gog??0xc89a3a,'gold'),gl=castMat(0x9fe6ff,'gloss');p.a(new THREE.TorusGeometry(1,.035,8,48),castMat(0x3a2418,'leather'),castM([0,hc[1]+hr*.42,-hr*.08],[CAST_PI/2-.45,0,0],[hr*1.115,hr*1.115,hr*1.115]));
  for(const k of[1,-1]){const q=P(k*.36,.6,1.08);const rot=[-.55,k*.36,0];p.a(new THREE.TorusGeometry(1,.26,10,24),gm,castM(q,rot,hr*.2));p.sph(hr*.2,gl,q,[1,1,.45],rot);}
  p.seg(P(.15,.62,1.1),P(-.15,.62,1.1),hr*.05,hr*.05,gm);p.done(c.B.head,.008*(hr/.21));},
 fur(c,o){const hr=c.d.hr,hc=c.hc;c.hatO={p:[0,hc[1]+hr*.5,-hr*.04],tilt:-.12};const p=new CAST_P(),m=castMat(o.c??0x5a3a24,'knit',CAST_TX.knit),f=castMat(o.f??0xf0e6d4,'knit',CAST_TX.knit),P=(y,pi,rr)=>castHP(c,y,pi,rr);
  castCap(c,p,m,{th:1.45,tilt:-.32,r:1.1});p.a(new THREE.TorusGeometry(1,.2,12,44),f,castM([0,hc[1]+hr*.36,-hr*.06],[CAST_PI/2-.32,0,0],hr*1.1));
  for(const k of[1,-1])p.sph(1,f,P(k*1.5,-.3,1.02),[hr*.22,hr*.44,hr*.34],[0,k*1.5,0]);p.sph(hr*.16,f,[0,hc[1]+hr*1.12,-hr*.18]);p.done(c.B.head,.008);c.hatR=hr*1.25;},
 straw(c,o){const hr=c.d.hr,hc=c.hc;c.hatO={p:[0,hc[1]+hr*.5,-hr*.04],tilt:-.12};const p=new CAST_P(),m=castMat(o.c??0xe8c870,'cloth');
  p.a(castLath([[0,hr*.62],[hr*.82,hr*.6],[hr*1.0,hr*.25],[hr*1.05,0],[hr*1.9,-.01],[hr*2.05,hr*.06],[hr*2.05,hr*.04],[hr*1.9,-.035],[hr*1.0,-.03]],40),m,castM([0,hc[1]+hr*.5,-hr*.04],[-.12,0,0]));
  p.a(castLath([[hr*1.015,hr*.02],[hr*1.035,hr*.18],[hr*.99,hr*.2]],40),castMat(o.band??0x9a3020),castM([0,hc[1]+hr*.5,-hr*.04],[-.12,0,0]));p.done(c.B.head,.008);c.hatR=hr*2.1;c.hatY=hc[1]+hr*.5;},
 toque(c,o){const hr=c.d.hr,hc=c.hc;c.hatO={p:[0,hc[1]+hr*.38,-hr*.03],tilt:-.1};const p=new CAST_P(),m=castMat(0xffffff,'cloth');
  p.a(castLath([[0,0],[hr*1.02,0],[hr*1.04,hr*.38],[hr*1.15,hr*.55],[hr*1.35,hr*.9],[hr*1.3,hr*1.2],[hr*.9,hr*1.38],[0,hr*1.42]],36),m,castM([0,hc[1]+hr*.38,-hr*.03],[-.1,0,0]));
  for(let i=0;i<8;i++){const a=i/8*2*CAST_PI;p.sph(hr*.42,m,[Math.sin(a)*hr*.95,hc[1]+hr*1.55,-hr*.03+Math.cos(a)*hr*.95-hr*.1],[1,.9,1]);}p.done(c.B.head,.008);c.hatR=hr*1.45;},
 police(c,o){const hr=c.d.hr,hc=c.hc;c.hatO={p:[0,hc[1]+hr*.55,-hr*.05],tilt:-.14};const p=new CAST_P(),m=castMat(o.c??0x1c2a4a,'cloth'),b=castMat(0x101010,'gloss');
  p.a(castLath([[0,hr*.42],[hr*1.18,hr*.45],[hr*1.22,hr*.36],[hr*1.02,hr*.1],[hr*1.04,-hr*.05],[hr*.98,-hr*.06]],40),m,castM([0,hc[1]+hr*.55,-hr*.05],[-.14,0,0]));
  p.a(new THREE.TorusGeometry(1,.08,8,40),b,castM([0,hc[1]+hr*.52,-hr*.05],[CAST_PI/2-.14,0,0],hr*1.04));
  p.sph(1,b,castHP(c,0,.42,1.1),[hr*.75,hr*.05,hr*.42],[.25,0,0]);p.sph(hr*.13,castMat(0xe8c040,'gold'),castHP(c,0,.75,1.12),[1,1.15,.4],[-.5,0,0]);p.done(c.B.head,.008);c.hatR=hr*1.22;},
 hardhat(c,o){const hr=c.d.hr,hc=c.hc;c.hatO={p:[0,hc[1]+hr*.42,-hr*.04],tilt:-.1};const p=new CAST_P(),m=castMat(o.c??0xffc81e,'plastic');
  p.a(castLath([[0,hr*1.0],[hr*.6,hr*.92],[hr*.98,hr*.6],[hr*1.1,hr*.18],[hr*1.12,hr*.04],[hr*1.3,0],[hr*1.32,-hr*.06],[hr*1.05,-hr*.04]],40),m,castM([0,hc[1]+hr*.42,-hr*.04],[-.1,0,0],[1,1,1.08]));
  p.seg(castHP(c,0,1.45,1.42),castHP(c,CAST_PI,1.1,1.36),hr*.1,hr*.1,m);p.done(c.B.head,.008);c.hatR=hr*1.32;},
 tricorn(c,o){const hr=c.d.hr,hc=c.hc;c.hatO={p:[0,hc[1]+hr*.46,-hr*.05],tilt:-.12};const p=new CAST_P(),m=castMat(o.c??0x1a1418,'cloth');
  const g=castLath([[0,hr*.7],[hr*.8,hr*.66],[hr*1.02,hr*.2],[hr*1.05,0],[hr*1.6,hr*.06],[hr*1.75,hr*.4],[hr*1.7,hr*.42],[hr*1.55,hr*.1],[hr*1.0,hr*.02]],60);
  const ps=g.attributes.position;for(let i=0;i<ps.count;i++){const x=ps.getX(i),z=ps.getZ(i),r=Math.hypot(x,z);if(r>hr*1.1){const a=Math.atan2(x,z),w=Math.pow(Math.max(0,Math.cos(3*a)),2);const f=(r-hr*1.1)/(hr*.65);ps.setY(i,ps.getY(i)*(.2+.8*(1-w))+0);ps.setX(i,x*(1-.18*w*f));ps.setZ(i,z*(1-.18*w*f));}}g.computeVertexNormals();
  p.a(g,m,castM([0,hc[1]+hr*.46,-hr*.05],[-.12,0,0]));p.sph(hr*.16,castMat(0xf4f0e6,'plastic'),castHP(c,0,.72,1.08),[1,1,.35],[-.4,0,0]);
  p.done(c.B.head,.009);c.hatR=hr*1.8;c.hatY=hc[1]+hr*.5;},
 knight(c,o){const hr=c.d.hr,hc=c.hc,p=new CAST_P(),m=castMat(0xc8ccd4,'metal'),gm=castMat(0xd8b040,'gold'),R=1.13;
  // open-face helmet: one rounded steel shell with a wide arched face opening (whole face visible), cheek guards behind the eyes, neck guard at the back
  const W=1.3,arch=y=>.46-.22*(y/W)*(y/W),open=(y,pt)=>(Math.abs(y)<W&&pt<arch(y))||pt<(Math.abs(y)<2.2?-.62:-.8);
  const sg=new THREE.SphereGeometry(1,64,40).toNonIndexed(),P=sg.attributes.position,N=sg.attributes.normal,keep=[],kn=[];
  for(let i=0;i<P.count;i+=3){let cx=0,cy=0,cz=0;for(let j=0;j<3;j++){cx+=P.getX(i+j);cy+=P.getY(i+j);cz+=P.getZ(i+j);}const yaw=Math.atan2(cx,cz),pit=Math.atan2(cy,Math.hypot(cx,cz));if(open(yaw,pit))continue;
   for(let j=0;j<3;j++){keep.push(P.getX(i+j),P.getY(i+j),P.getZ(i+j));kn.push(N.getX(i+j),N.getY(i+j),N.getZ(i+j));}}
  const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(keep,3));hg.setAttribute('normal',new THREE.Float32BufferAttribute(kn,3));
  const hs=[hr*R,hr*R*(c.D.headY||1),hr*R*(c.D.headZ||.98)];p.a(hg,m,castM(hc,[0,0,0],hs));
  // rolled rim around the face opening and along the lower edge (gives the shell visible thickness)
  const HP=(y,pt,rr=R)=>castHP(c,y,pt,rr),rim=[];for(let i=0;i<=40;i++){const u=i/40;let y,pt;if(u<.2){y=-W;pt=lerp(-.62,arch(-W),u/.2);}else if(u<.8){y=lerp(-W,W,(u-.2)/.6);pt=arch(y);}else{y=W;pt=lerp(arch(W),-.62,(u-.8)/.2);}rim.push(CAST_V(...HP(y*.995,pt,R+.01)));}
  p.a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim),80,hr*.055,8,false),m,null);
  const low=[];for(let i=0;i<=40;i++){const y=lerp(W,2*CAST_PI-W,i/40),pt=Math.abs(fr((y+CAST_PI)/(2*CAST_PI))*2*CAST_PI-CAST_PI)<2.2?-.62:-.8;low.push(CAST_V(...HP(y,pt-.01,R+.01)));}
  p.a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(low),80,hr*.05,8,false),m,null);
  for(const k of[1,-1]){p.sph(hr*.065,m,HP(k*W,-.62,R+.01));p.sph(hr*.09,gm,HP(k*1.75,-.05,R+.03),[1,1,.4],[0,k*1.75,0]);}
  // gold brow band, crest ridge and plume
  {const bd=[];for(let i=0;i<=64;i++)bd.push(CAST_V(...castHP(c,i/64*2*CAST_PI,.6,R+.012)));p.a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bd,true),128,hr*.045,8,true),gm,null);}
  for(let i=0;i<12;i++)p.sph(hr*.06,m,castHP(c,0,.62+i*.2,R+.01));
  for(let i=0;i<9;i++){const u=i/8;p.sph(hr*(.22-.08*u),castMat(o.plume??0xd02a2a,'cloth'),[0,hc[1]+hr*(1.12+.25*Math.sin(u*2.4)),-hr*(.1+u*1.1)],[.8,1,1.2]);}
  p.done(c.B.head,.009);},
 astro(c,o){const hr=c.d.hr,hc=c.hc,p=new CAST_P();p.sph(hr*1.42,castMat(0xbfe8ff,'glass'),[hc[0],hc[1]+hr*.05,hc[2]+hr*.05],1,null,false);
  p.a(new THREE.TorusGeometry(1,.18,10,40),castMat(0xd8dde6,'plastic'),castM([0,-.01,0],[CAST_PI/2,0,0],hr*1.15));p.done(c.B.head,.009,false);},
};
// ---------- beards: clumps of rounded tufts on the jaw surface, the mouth stays clear ----------
// outer surface point of head (+ jaw) along a head-space direction, pushed out by 'out'
function castSurf(c,yaw,pit,out=0){const hr=c.d.hr,h=c.hc,D=c.D,dx=Math.sin(yaw)*Math.cos(pit),dy=Math.sin(pit),dz=Math.cos(yaw)*Math.cos(pit);
 const rx=hr,ry=hr*(D.headY||1),rz=hr*(D.headZ||.98);let t=1/Math.sqrt(dx*dx/(rx*rx)+dy*dy/(ry*ry)+dz*dz/(rz*rz));
 if(D.jaw){const jr=[hr*.78*D.jaw,hr*.78*.7,hr*.78*.85],o=[0,-hr*.35,hr*.1];// ray from hc vs jaw ellipsoid
  const a=dx*dx/(jr[0]*jr[0])+dy*dy/(jr[1]*jr[1])+dz*dz/(jr[2]*jr[2]),b=-2*(dx*o[0]/(jr[0]*jr[0])+dy*o[1]/(jr[1]*jr[1])+dz*o[2]/(jr[2]*jr[2])),cc=o[0]*o[0]/(jr[0]*jr[0])+o[1]*o[1]/(jr[1]*jr[1])+o[2]*o[2]/(jr[2]*jr[2])-1,q=b*b-4*a*cc;
  if(q>0)t=Math.max(t,(-b+Math.sqrt(q))/(2*a));}
 t+=out;return [h[0]+dx*t,h[1]+dy*t,h[2]+dz*t];}
// one closed smooth volume grown out of the jaw surface: thick at the chin, tapering into the skin at the edges,
// a scalloped top edge that leaves the mouth clear, lumpy clumps and strand texture so it reads as hair, not a mask
CAST_TX.beard=ctex(128,128,(x,w,h)=>{let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;x.fillStyle='#fff';x.fillRect(0,0,w,h);x.lineCap='round';for(let i=0;i<70;i++){const px=rnd()*w,py=rnd()*h,L=10+rnd()*22;x.strokeStyle=rnd()<.6?'rgba(0,0,0,.16)':'rgba(255,255,255,.22)';x.lineWidth=1.5+rnd()*2;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+(rnd()-.5)*8,py+L*.5,px+(rnd()-.5)*6,py+L);x.stroke();}},[10,5]);
function castBeard(c,o){const hr=c.d.hr,col=new THREE.Color(o.c??0x8a4a20),m=castMat(col.getHex(),'fur',CAST_TX.beard),m2=castMat(col.clone().multiplyScalar(.85).getHex(),'fur');
 const big=o.big?1:0,T0=hr*(o.th??(big?.16:.075)),chin=o.chin??(big?.9:.55),sw=o.side??1.5;
 const top=y=>{const a=Math.abs(y);const t0=big?-.8:-.72;return (a<.4?t0:a<.8?lerp(t0,-.42,ez((a-.4)/.4)):a<1.2?lerp(-.42,-.04,ez((a-.8)/.4)):lerp(-.04,.16,ez(cl((a-1.2)/.3))))+.035*Math.sin(a*17);};
 const g=new THREE.SphereGeometry(1,96,64),P=g.attributes.position;
 for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),yaw=Math.atan2(x,z),pit=Math.asin(cl(y,-1,1)),ay=Math.abs(yaw);
  const e=top(yaw),wv=ez(cl((e-pit)/.16))*ez(cl((sw-ay)/.16))*(pit<-1.25&&ay>1.6?0:1);
  const lump=1+(big?.3:.16)*Math.sin(yaw*9+pit*5)*Math.sin(pit*12-yaw*4)+.08*Math.sin(yaw*23);
  const th=T0*wv*lump*(1+chin*ez(cl((-pit-.55)/.55))*ez(cl((1.25-ay)/.5)));
  const q=castSurf(c,yaw,pit,-hr*.035+th);
  if(big&&wv>0){const fz=ez(cl((-pit-.62)/.75))*ez(cl((1.4-ay)/.5))*wv;const dr=hr*.78*fz*(.8+.2*Math.cos(yaw*1.8));q[1]-=dr;q[2]+=dr*.5;q[0]*=1+.1*fz;}
  P.setXYZ(i,...q);}
 g.computeVertexNormals();const p=new CAST_P();p.a(g,m,null);
 // moustache: two rounded lobes above the mouth (the lip line stays visible below them)
 const ms=o.ms??(big?1.12:1);for(const k of[1,-1]){const a=castSurf(c,k*.04,-.23,hr*.03),b=castSurf(c,k*.2*ms,-.27,hr*.03),e=castSurf(c,k*.36*ms,-.42*(big?1.1:1),hr*.0);
  p.seg(a,b,hr*.085*ms,hr*.08*ms,m2);p.seg(b,e,hr*.08*ms,hr*.05*ms,m2);}
 p.done(c.B.head,.006*(hr/.21));}
// ---------- accessories ----------
const CAST_ACC={
 scarf(c,o){const d=c.d,p=new CAST_P(),m=castMat(o.c??0xffcf1a,'knit',CAST_TX.knit),y=d.tor*.965;
  p.a(new THREE.TorusGeometry(1,.38,10,30),m,castM([0,y,0],[CAST_PI/2,0,0],[d.nr*1.75,d.nr*1.6*(1.05),d.nr*1.25]));p.sph(d.nr*.75,m,[d.nr*.9,y-.01,d.nr*1.1],[1,.9,.8]);p.done(c.B.chest,.008);
  c.scarf=[];for(const [i,off] of [[0,.0],[1,.5]]){let par=G(c.B.chest,[d.nr*(1.0+i*.35),y-.02,-d.cr*d.cd*.72]);const segs=[];const n=6,L=o.len??(.065*d.H/1.2)*(i?1:1.25);
   for(let j=0;j<n;j++){const q=new CAST_P();q.a(castCapG(.022,.02,L),m,castM([0,0,0],[0,0,0],[2.2*(d.hr/.2),1,.55]));q.done(par,.006);segs.push(par);const nx=G(par,[0,-L,0]);par=nx;}
   c.scarf.push({segs,off});}},
 glasses(c,o){const hr=c.d.hr,p=new CAST_P(),m=castMat(o.c??0x2a2420,'gloss'),ex=c.D.eyeX??.36,ey=c.D.eyeY??-.03,es=c.D.eye||1;
  for(const k of[1,-1]){const q=castHP(c,k*ex,ey,1.13);const rot=[-ey,k*ex,0];const r=hr*.24*es*(o.s||1);p.a(new THREE.TorusGeometry(1,.07,8,30),m,castM(q,rot,[r,o.half?r*.7:r,r]));p.sph(1,castMat(0xdff4ff,'glass'),q,[r,o.half?r*.7:r,r*.15],rot,false);
   p.seg(castHP(c,k*(ex+.25),ey+.02,1.1),castHP(c,k*1.42,ey+.05,1.04),hr*.022,hr*.02,m,false);}
  p.seg(castHP(c,.12,ey+.05,1.13),castHP(c,-.12,ey+.05,1.13),hr*.022,hr*.022,m,false);p.done(c.B.head,.004);},
 goggles(){},
 moustache(c,o){const hr=c.d.hr,p=new CAST_P(),m=castMat(o.c??0x2a1a12,'hair'),s=o.s||1;
  for(const k of[1,-1]){p.seg(castHP(c,k*.05,-.27,1.02),castHP(c,k*.32*s,-.36,1.0),hr*.09*s,hr*.065*s,m);if(o.curl)p.seg(castHP(c,k*.32*s,-.36,1.0),castHP(c,k*.42*s,-.2,.97),hr*.065*s,hr*.03,m);}p.done(c.B.head,.006);},
 beard(c,o){castBeard(c,o);},
 eyepatch(c,o){const hr=c.d.hr,m=castMat(0x141010,'leather'),ex=c.D.eyeX??.36,ey=c.D.eyeY??-.03,es=c.D.eye||1;
  // one thin closed volume grown out of the face surface: a rounded patch over the right eye (2.5 mm proud of the skin, crisp edge) and a strap band
  const ce=-ex,cp=ey+.02,rw=.3*es,rh=.27*es;// patch half-size in yaw / pitch (radians)
  const n=CAST_V().crossVectors(CAST_V(Math.sin(ce)*Math.cos(cp),Math.sin(cp),Math.cos(ce)*Math.cos(cp)),CAST_V(Math.sin(1.2)*Math.cos(.62),Math.sin(.62),Math.cos(1.2)*Math.cos(.62))).normalize();
  const g=new THREE.SphereGeometry(1,200,130),P=g.attributes.position;
  for(let i=0;i<P.count;i++){const v=CAST_V(P.getX(i),P.getY(i),P.getZ(i)),yaw=Math.atan2(v.x,v.z),pit=Math.asin(cl(v.y,-1,1));
   const q=Math.hypot((yaw-ce)/rw,(pit-cp)/rh),inP=ez(cl((1.04-q)/.08));
   const sb=Math.abs(v.dot(n)),inS=ez(cl((.058-sb)/.026))*(v.z<.2||v.y>.1?1:0)*(1-ez(cl((-.35-pit)/.1)));
   const w=Math.max(inP,inS*.75),out=lerp(-hr*.03,hr*.012+(inP>0?hr*.012*inP*(1-q*q*.3):0),w);
   P.setXYZ(i,...castSurf(c,yaw,pit,out+hr*.08*inS*ez(cl((Math.abs(yaw)-.9)/.3))*ez(cl((pit+.1)/.15))));}
  g.computeVertexNormals();const p=new CAST_P();p.a(g,m,null);p.done(c.B.head,.0035);},
 earrings(c,o){const hr=c.d.hr,p=new CAST_P();for(const k of[1,-1])p.sph(hr*.07,castMat(o.c??0xe8c040,'gold'),castHP(c,k*1.52,-.32,1.0));p.done(c.B.head,.003);},
 pearls(c,o){const d=c.d,p=new CAST_P(),m=castMat(0xfff8ee,'gloss');for(let i=0;i<22;i++){const a=(i/21-.5)*3.6;const q=castCS(d,a,d.tor*(.96-.12*Math.cos(a/1.8)),1.04);p.sph(.011*d.hr/.2,m,q);}p.done(c.B.chest,.003);},
 tie(c,o){const d=c.d,p=new CAST_P(),m=castMat(o.c??0xc02020,'gloss');const a=castCS(d,0,d.tor*.9,1.04),b=castCS(d,0,d.tor*.35,1.06);p.sph(.022,m,a,[1,.8,.6]);p.seg(a,b,.018,.03,m);p.done(c.B.chest,.005);},
 neckerchief(c,o){const d=c.d,p=new CAST_P(),m=castMat(o.c??0xd02a2a,'cloth');p.a(new THREE.TorusGeometry(1,.3,8,28),m,castM([0,d.tor*.96,0],[CAST_PI/2,0,0],[d.nr*1.5,d.nr*1.4,d.nr*1.1]));
  const a=castCS(d,0,d.tor*.93,1.02);p.seg(a,[a[0],a[1]-.07,a[2]+.01],.035,.008,m);p.done(c.B.chest,.006);},
 stethoscope(c,o){const d=c.d,p=new CAST_P(),m=castMat(0x202428,'rubber'),mt=castMat(0xc8ccd4,'metal');
  const pts=[];for(let i=0;i<=10;i++){const a=(i/10-.5)*3.4;pts.push(castCS(d,a,d.tor*(.97-.05*Math.cos(a)),1.06));}for(let i=0;i<10;i++)p.seg(pts[i],pts[i+1],.012,.012,m);
  const L=castCS(d,.3,d.tor*.55,1.05),R=castCS(d,-.3,d.tor*.6,1.05);p.seg(pts[2],L,.011,.011,m);p.seg(pts[8],R,.011,.011,m);p.sph(.026,mt,[L[0],L[1]-.012,L[2]],[1,1,.5]);p.done(c.B.chest,.004);},
 badge(c,o){const d=c.d,p=new CAST_P();p.sph(.028*d.hr/.2,castMat(o.c??0xe8c040,'gold'),castCS(d,.42,d.tor*.7,1.03),[1,1.15,.35],[0,.42,0]);p.done(c.B.chest,.004);},
 namebadge(c,o){const d=c.d,p=new CAST_P();p.sph(.03,castMat(0xffffff,'plastic'),castCS(d,.45,d.tor*.66,1.03),[1,.5,.25],[0,.45,0]);p.done(c.B.chest,.004);},
 straps(c,o){const d=c.d,p=new CAST_P(),m=castMat(o.c,'cloth',o.tx?CAST_TX[o.tx]:null);
  for(const k of[1,-1]){const a=castCS(d,k*.42,d.tor*.66,1.03),b=castCS(d,k*.55,d.tor*.93,1.02),e=[k*d.sx*.55,d.tor*1.0,0],f=castCS(d,CAST_PI-k*.5,d.tor*.9,1.02),g=castCS(d,CAST_PI-k*.25,d.tor*.35,1.03);
   p.seg(a,b,.016,.016,m);p.seg(b,e,.016,.016,m);p.seg(e,f,.016,.016,m);p.seg(f,g,.016,.016,m);p.sph(.014,castMat(0xd8c080,'gold'),a,[1,1,.6]);}
  p.a(castLath(castChestPts(d,1.035,0,d.tor*.68).slice(1,-1),10,-.5,1.0),m,castM([0,0,0],[0,0,0],[1,1,d.cd]));p.done(c.B.chest,.006);},
 vest(c,o){const d=c.d,p=new CAST_P(),m=castMat(o.c,o.mk||'cloth'),gap=o.gap??.35;p.a(castLath(castChestPts(d,1.04,-.02,d.tor*.93).slice(1,-1),32,gap,2*CAST_PI-2*gap),m,castM([0,0,0],[0,0,0],[1,1,d.cd]));
  if(o.stripes)for(const y of o.stripes)p.a(castLath(castChestPts(d,1.06,y*d.tor,y*d.tor+.028).slice(1,-1),32,gap,2*CAST_PI-2*gap),castMat(0xdfe6ee,'metal'),castM([0,0,0],[0,0,0],[1,1,d.cd]));
  if(o.buttons)for(let i=0;i<4;i++)p.sph(.01,castMat(0xe8d8a0,'gold'),castCS(d,gap+.04,d.tor*(.15+i*.17),1.06),[1,1,.6]);p.done(c.B.chest,.007);},
 belt(c,o){const d=c.d,p=new CAST_P();p.a(new THREE.TorusGeometry(1,.1,8,30),castMat(o.c??0x141414,'leather'),castM([0,d.wu+.02,0],[CAST_PI/2,0,0],[d.wr*1.04,d.wr*1.04*d.cd*1.02,d.wr*1.04]));
  p.sph(.022,castMat(o.buckle??0xd8c060,'gold'),[0,d.wu+.02,d.wr*d.cd*1.05],[1.2,.9,.4]);if(o.pouch)for(const k of[1,-1])p.sph(.035,castMat(o.c??0x141414,'leather'),[k*d.wr*.85,d.wu-.01,d.wr*d.cd*.55],[1,1,.7]);p.done(c.B.hips,.006);},
 pauldrons(c,o){const d=c.d;for(const s of 'LR'){const p=new CAST_P();p.a(new THREE.SphereGeometry(1,24,12,0,2*CAST_PI,0,CAST_PI*.55),castMat(0xc8ccd4,'metal'),castM([0,.012,0],[0,0,(s==='L'?-1:1)*.35],[d.ru[0]*1.9,d.ru[0]*1.5,d.ru[0]*1.8]));p.done(c.B['sh'+s],.007);}},
 tabard(c,o){const d=c.d,p=new CAST_P(),m=castMat(o.c??0x2040a0,'cloth');for(const ph of[0,CAST_PI]){p.a(castShell(.02,d.wr*1.12,d.wr*1.25,d.th*.55,.008,12,ph-.5,1.0),m,castM([0,d.wu*.6,0],[0,0,0],[1,1,d.cd*1.12]));}
  const B=c.B;p.done(B.skirt||(B.skirt=G(B.hips,[0,0,0])),.007);c.skirtK=c.skirtK||.6;
  const q=new CAST_P();q.a(castLath(castChestPts(d,1.03,.0,d.tor*.8).slice(1,-1),10,-.5,1.0),m,castM([0,0,0],[0,0,0],[1,1,d.cd]));q.sph(.045,castMat(o.em??0xf0c030,'gold'),castCS(d,0,d.tor*.5,1.05),[1,1.1,.3]);q.done(c.B.chest,.007);},
 backpack(c,o){c._back=.15;const d=c.d,p=new CAST_P(),m=castMat(o.c??0xdfe3ea,'plastic');p.sph(1,m,[0,d.tor*.55,-d.cr*d.cd-.06],[d.cr*.85,d.tor*.42,.09]);p.sph(1,castMat(o.c2??0xe86a20,'plastic'),[0,d.tor*.85,-d.cr*d.cd-.1],[d.cr*.5,.04,.05]);p.done(c.B.chest,.008);},
 chestbox(c,o){const d=c.d,p=new CAST_P();p.sph(1,castMat(0xb8c0cc,'plastic'),castCS(d,0,d.tor*.55,1.06),[d.cr*.5,d.tor*.16,.03]);
  [[0xe03030,-.25],[0x30c060,0],[0x3070e0,.25]].forEach(([cc,a])=>p.sph(.012,castMat(cc,'gloss'),castCS(d,a,d.tor*.56,1.14)));p.sph(.03,castMat(o.flag??0x2050c0,'cloth'),castCS(d,.65,d.tor*.72,1.03),[1.2,.8,.3],[0,.6,0]);p.done(c.B.chest,.005);},
 headphones(c,o){const d=c.d,p=new CAST_P(),m=castMat(o.c??0x202020,'plastic');p.a(new THREE.TorusGeometry(1,.1,8,30,CAST_PI),m,castM([0,d.tor*1.0,-.01],[CAST_PI/2+.2,0,CAST_PI],[d.nr*2.3,d.nr*2.0,d.nr*2.3]));
  for(const k of[1,-1])p.sph(1,castMat(o.c2??0xe02a2a,'plastic'),[k*d.nr*2.2,d.tor*1.0,.005],[.02,.042,.042]);p.done(c.B.chest,.006);},
 armor(c,o){const d=c.d;for(const s of 'LR'){const p=new CAST_P(),m=castMat(0xc8ccd4,'metal');p.a(castCapG(d.rs[1]*1.35,d.rs[1]*1.25,d.sh*.62),m,castM([0,-d.sh*.25,0]));p.sph(d.rt[1]*1.25,m,[0,0,.015],[1,1,.9]);p.done(c.B['sn'+s],.007);
   const q=new CAST_P();q.a(castCapG(d.rf[1]*1.35,d.rf[1]*1.25,d.al*.55),m,castM([0,-d.al*.42,0]));q.done(c.B['fa'+s],.007);}},
 hood(){},
};
// =============================================================================================
// POSES: a pose is plain numbers so any two blend smoothly. Hands may be in frame
// 's' (shoulder-relative, root axes), 'c' (chest-local) or 'r' (root-local). Feet are root-local ankle points.
// =============================================================================================
function castBase(c){const d=c.d;return {bx:0,by:0,bz:0,brx:0,bry:0,brz:0,hx:0,hy:0,hz:0,hrx:0,hry:0,hrz:0,srx:d.hunch,sry:0,srz:0,nrx:-d.hunch*.7,nry:0,nrz:0,
 fL:[d.fx,d.an,0],fR:[-d.fx,d.an,0],fpL:0,fpR:0,fyL:.07,fyR:-.07,frL:0,frR:0,
 hL:[.035,-(d.armL+d.pl*.2)*.93,.04],hR:[-.035,-(d.armL+d.pl*.2)*.93,.04],hfL:'s',hfR:'s',tL:[0,0,1],tR:[0,0,1],dL:[0,-1,.05],dR:[0,-1,.05],gL:'relax',gR:'relax',drop:1,skirt:1};}
const castSide=s=>s==='L'?1:-1;
const CAST_ACT={
 idle(c,t,o){const d=c.d,P=castBase(c),b=Math.sin(t*1.9+c._ph);P.hy=-.004+.003*b;P.srx+=.015*b;P.nrx+=-.01*b;P.hx=.012*Math.sin(t*.5+c._ph);P.hrz=-.02*Math.sin(t*.5+c._ph);P.srz=.025*Math.sin(t*.5+c._ph);
  P.hL[2]+=.008*b;P.hR[2]+=.008*b;P.nry=.06*Math.sin(t*.37+c._ph);return P;},
 talk(c,t,o){const P=CAST_ACT.idle(c,t,o),d=c.d;const a=Math.sin(t*2.3+c._ph),b=Math.sin(t*1.3+1+c._ph),e=(o.intensity??1);
  const up=.5+.5*Math.sin(t*.9+c._ph);
  P.hR=[-(d.sx*.55+.06*b),d.tor*(.22+.12*up*e)+.04*a,d.cr*d.cd+.1+.08*up];P.hfR='c';P.tR=[.25,.85,.4];P.dR=[-.25,.35,1];P.gR='open';
  if(e>.5){const w=.5+.5*Math.sin(t*1.1+2);P.hfL='c';P.hL=[d.sx*.6+.05*a,d.tor*(.12+.1*w),d.cr*d.cd+.06+.06*w];P.tL=[-.25,.85,.4];P.dL=[.25,.35,1];P.gL='open';}
  P.nrx+=.05*Math.sin(t*3.1);P.nry+=.08*b;P.srx+=.03*up;c._talk=true;return P;},
 walk(c,t,o){return castLoco(c,t,o,'walk');},run(c,t,o){return castLoco(c,t,o,'run');},sneak(c,t,o){return castLoco(c,t,o,'sneak');},
 push(c,t,o){const d=c.d,v=o.speed??.5,P=castLoco(c,t,{...o,speed:v,stance:.72},'walk');P.hz-=.1;P.srx+=.3;P.hrx+=.12;P.nrx-=.3;P.hy-=d.legL*.04;
  const z=(o.dist??(d.armL*.82+.1+d.pd*.5))-d.pd*.5,y=d.shY-.06;for(const s of 'LR'){const k=castSide(s);P['h'+s]=[k*d.sx*1.05,y,z];P['hf'+s]='r';P['t'+s]=[-k,0,0];P['d'+s]=[0,1,.05];P['g'+s]='flat';}
  // push = stagger stance when not moving
  if(v<.05){P.fL=[d.fx,d.an,.18];P.fR=[-d.fx,d.an,-.28];P.fpR=.45;P.fR[1]=d.an+.05;}return P;},
 carry(c,t,o){const d=c.d,P=CAST_ACT.idle(c,t,o),sz=o.size||c._carry||[.4,.3,.3];P.srx-=.07;P.nrx+=.05;
  const z=d.cr*d.cd+d.cr*.27*d.belly+sz[2]*.5+.02,y=d.tor*.42,reach=(d.au+d.al)*.97;for(const s of 'LR'){const k=castSide(s),hx=sz[0]*.5+d.pd*.36,dx=hx-d.sx,dy=y-d.tor*.86;const zr=Math.sqrt(Math.max(0,reach*reach-dx*dx-dy*dy));P['h'+s]=[k*hx,y,cl(zr,z-sz[2]*.5+.05,z)];P['hf'+s]='c';P['t'+s]=[0,1,.15];P['d'+s]=[-k*.14,-.1,1];P['g'+s]='flat';}return P;},
 hold(c,t,o){const d=c.d,P=CAST_ACT.idle(c,t,o),s=o.side||(c.held.R?'R':c.held.L?'L':'R'),k=castSide(s),hi=o.high??0;
  const top=(c._top&&c._top[s])||0,pw=(c._pw&&c._pw[s])||.03,y0=Math.max(-d.tor*.3,Math.min(d.tor*.25,d.tor*.86-top*.6));
  P['h'+s]=[k*lerp(Math.max(d.sx+.07,top>d.tor*.5?d.hr+pw+.04:0),d.sx*.6,hi),lerp(y0,d.tor+d.nk+d.hr*1.4,hi),d.cr*d.cd*.7+d.cr*.25*d.belly+lerp(.1,.12,hi)];P['hf'+s]='c';P['t'+s]=[0,1,0];P['d'+s]=[-k*.4,0,1];P['g'+s]='grip';
  if(o.both){const s2=s==='R'?'L':'R';P['h'+s2]=[-k*d.sx*.3,lerp(d.tor*.3,d.tor+d.nk+d.hr*1.3,hi),d.cr*d.cd+.14];P['hf'+s2]='c';P['t'+s2]=[0,1,0];P['d'+s2]=[k*.4,0,1];P['g'+s2]='grip';}return P;},
 wave(c,t,o){const d=c.d,P=CAST_ACT.idle(c,t,o),s=o.side||'R',k=castSide(s),w=Math.sin(t*8);
  P['h'+s]=[k*(Math.max(d.sx+.14,c.hatR?c.hatR*.8:0)+.08*w),d.tor+d.nk+d.hr*(c.hatR?.6:.9),.12];P['hf'+s]='c';P['t'+s]=[-k,0,0];P['d'+s]=[k*.35*w,1,0];P['g'+s]='open';P.srz=-k*.06;P.nrz=k*.08;P.hx=-k*.015;return P;},
 point(c,t,o){const d=c.d,P=CAST_ACT.idle(c,t,o),s=o.side||'R',k=castSide(s);let dir=CAST_V(k*.3,.05,1);
  if(o.target){c.g.updateMatrixWorld();const L=c.g.worldToLocal(CAST_V(...o.target));dir.set(L.x-k*d.sx,L.y-d.shY,L.z);if(dir.z<.15)dir.z=.15;}dir.normalize();
  P['h'+s]=[dir.x*d.armL*.95,dir.y*d.armL*.95,dir.z*d.armL*.95];P['hf'+s]='s';P['t'+s]=[0,1,0];P['d'+s]=[dir.x,dir.y,dir.z];P['g'+s]='point';P.sry=k*.1;c._look=c._look||o.target;return P;},
 cheer(c,t,o){const d=c.d,P=CAST_ACT.idle(c,t,o),j=Math.max(0,Math.sin(t*7.5));P.by=.07*j*(o.intensity??1);P.fpL=P.fpR=.3*j;
  for(const s of 'LR'){const k=castSide(s),w=Math.sin(t*7.5+k);let hx=d.sx+.2,hy=d.tor+d.nk+d.hr*1.6;
   // wide hat (arms too short to reach round the brim): fists up beside the head, under the brim, like wave
   if(c.hatR){hx=Math.max(d.sx+.2,c.hatR*.8);hy=d.tor+d.nk+d.hr*(.62-cl((c.hatR-d.hr*1.6)/d.hr,0,1)*.4);}
   P['h'+s]=[k*(hx+.03*w),hy+.03*w,.05];P['hf'+s]='c';P['t'+s]=[0,0,1];P['d'+s]=[k*.3,1,0];P['g'+s]='fist';}P.nrx=-.18;return P;},
 fight(c,t,o){const d=c.d,P=castBase(c),bo=Math.sin(t*6);P.hy=-d.legL*.09+.012*bo;P.fL=[d.fx*1.5,d.an,.17];P.fR=[-d.fx*1.4,d.an,-.2];P.fyL=.3;P.fyR=-.4;P.hry=-.25;P.sry=-.1;P.srx=.12;P.nrx=-.1;P.nry=.25;
  const pc=fr(t/.75),ps=Math.floor(t/.75)%2?'L':'R',pu=pc<.35?Math.sin(pc/.35*CAST_PI):0;
  for(const s of 'LR'){const k=castSide(s),ex=s===ps?pu:0;P['h'+s]=[k*d.sx*(.5-.45*ex),d.tor*(.82+.08*ex)+d.nk,d.cr*d.cd+.1+ex*(d.armL*.85)];P['hf'+s]='c';P['t'+s]=[-k*.3,1,0];P['d'+s]=[k*.2*(1-ex),.4*(1-ex),1];P['g'+s]='fist';}
  P.sry+=(ps==='R'?-1:1)*.25*pu;return P;},
 sit(c,t,o){const d=c.d,P=castBase(c),seat=o.seat??(d.sh+d.an+.01),b=Math.sin(t*1.9+c._ph);const sb=Math.max(d.pb,d.rt[0]);P.hy=seat+sb-d.hipH;P.hz=0;P.hrx=-.06;P.srx=-.02+.012*b+d.hunch;P.drop=0;
  const fz=d.th*.98+.02,RR=.96*(d.th+d.sh),vv=seat+sb-d.an,fy=fz*fz+vv*vv>RR*RR?Math.max(d.an,seat+sb-Math.sqrt(Math.max(0,RR*RR-fz*fz))):d.an;P.fL=[d.fx*1.2,fy,fz];P.fR=[-d.fx*1.2,fy,fz];P.fpL=P.fpR=fy>d.an+.01?.5:0;
  for(const s of 'LR'){const k=castSide(s);P['h'+s]=[k*(d.fx+.015),seat+sb+d.rt[0]*1.05+d.pd*.5,d.th*.6];P['hf'+s]='r';P['t'+s]=[0,0,1];P['d'+s]=[-k*.2,-.25,1];P['g'+s]='relax';}P.skirt=1.04/(c.skirtK||.6);P.hug=1;return P;},
 lie(c,t,o){const d=c.d,P=castBase(c),b=Math.sin(t*1.5+c._ph);P.brx=-CAST_PI/2;P.by=Math.max(d.cr*d.cd,d.wr*d.cd*1.06)+(c._back||0)+.006*b;P.drape=1;P.bz=0;P.drop=0;P.srx=-.04;P.nrx=Math.asin(cl((d.hr*1.02-P.by)/(d.hr*.9),0,.95))+.05;
  P.bz=d.H*.46;const hz=-(d.hipH)+P.bz;// root = middle of the lying body; feet towards +z, head towards -z
  P.fL=[d.fx*1.3,d.an*.75,hz+d.legL*.98];P.fR=[-d.fx*1.3,d.an*.75,hz+d.legL*.98];P.fpL=P.fpR=-CAST_PI/2+.25;P.fyL=.35;P.fyR=-.35;P.frL=-.2;P.frR=.2;P.ground=0;
  for(const s of 'LR'){const k=castSide(s);P['h'+s]=[k*(d.sx+.12),d.pd*.6,hz-d.wu*.5-.02];P['hf'+s]='r';P['t'+s]=[0,0,1];P['d'+s]=[k*.3,-.1,-1];P['g'+s]='relax';}return P;},
 crawl(c,t,o){const d=c.d,v=o.speed??.35,gt=castGait('crawl',v,d.legL,d),p=o.phase??(t*v/gt.D),P=castBase(c);P.drop=0;
  const hipY=d.th+d.rs[0]*.9;P.hy=hipY-d.hipH;P.hrx=CAST_PI/2*.88;P.srx=-.12;P.nrx=-1.05;P.hz=0;
  const shZ=(d.wu+d.tor*.86)*Math.sin(P.hrx+P.srx*.6)+P.hz,shY=hipY+.05;
  for(const s of 'LR'){const k=castSide(s),u=fr(p+(s==='L'?0:.5)),u2=fr(p+(s==='L'?.5:0));
   let z=u<gt.s?gt.D*gt.s/2-gt.D*u:lerp(-gt.D*gt.s/2,gt.D*gt.s/2,ez((u-gt.s)/(1-gt.s))),y=u<gt.s?0:Math.sin((u-gt.s)/(1-gt.s)*CAST_PI)*.04;
   P['f'+s]=[k*d.fx*1.2,d.an*.6+y,z-d.sh*.95];P['fp'+s]=CAST_PI*.92;
   let hz=u2<gt.s?gt.D*gt.s/2-gt.D*u2:lerp(-gt.D*gt.s/2,gt.D*gt.s/2,ez((u2-gt.s)/(1-gt.s))),hy=u2<gt.s?0:Math.sin((u2-gt.s)/(1-gt.s)*CAST_PI)*.06;
   P['h'+s]=[k*(d.sx+.01),d.pd*.55+hy,shZ+.02+hz];P['hf'+s]='r';P['t'+s]=[-k,0,0];P['d'+s]=[k*.1,0,1];P['g'+s]='flat';}
  P.hrz=.05*Math.sin(p*2*CAST_PI);P.sry=.08*Math.sin(p*2*CAST_PI);P.skirt=1/(c.skirtK||.6);return P;},
 climb(c,t,o){const d=c.d,r=o.rung??.3,v=o.speed??.4,h=o.h??t*v,wz=o.wall??(d.cr*d.cd+.22),P=castBase(c),Pc=h/(2*r);P.drop=0;
  const lim=(w,base)=>{const q=Pc-w,n=Math.floor(q),f=q-n,m=cl(f/.25);return [base+2*n+2*ez(m),Math.sin(m*CAST_PI)];};
  const hb=Math.round((d.shY+.12)/r),fb=Math.round((d.an*.2)/r)+1;
  const yy={};for(const[s,w]of[['R',0],['L',.5]]){const k=castSide(s),[ix,arc]=lim(w,hb);const y=ix*r-h;P['h'+s]=[k*.17,y-d.pd*.2+.01,wz-.03-.1*arc];P['hf'+s]='r';P['t'+s]=[-k,0,0];P['d'+s]=[0,.7,.7];P['g'+s]=arc>.1?'relax':'grip';yy['h'+s]=y;}
  for(const[s,w]of[['L',.25],['R',.75]]){const k=castSide(s),[ix,arc]=lim(w,fb);const y=ix*r-h;P['f'+s]=[k*.12,y+d.an+.02+.05*arc,wz-d.fl*.42-.12*arc];P['fp'+s]=-.1*arc;P['fy'+s]=0;yy['f'+s]=y;}
  const fy=(yy.fL+yy.fR)/2;P.hy=fy+d.legL*.86-d.legL-.02+d.an*0;P.hz=wz-(d.cr*d.cd+.17)-.05;P.srx=.08;P.nrx=-.35;
  const sw=(yy.hR-yy.hL)/r;P.hrz=.06*sw;P.hx=-.02*sw;P.sry=.05*sw;P.ground=0;P.skirt=1/(c.skirtK||.6);return P;},
 jump(c,t,o){const d=c.d,P=castBase(c),T=o.loop?fr(t/1.4)*1.4:t,hh=o.height??.45*d.legL/.7;P.drop=0;let lift=0,cr=0,arm=0,tuck=0;
  if(T<.32){cr=ez(T/.32);arm=-cr;}else if(T<.42){const u=(T-.32)/.1;cr=1-u*1.25;arm=-1+u*2.5;}else if(T<1.0){const u=(T-.42)/.58;lift=4*u*(1-u)*hh;cr=-.1;arm=1.2-u*.6;tuck=Math.sin(u*CAST_PI);}else if(T<1.12){cr=ez((T-1.0)/.12)*.9;arm=.3;}else{cr=.9*(1-ez(cl((T-1.12)/.28)));arm=.3*(1-cl((T-1.12)/.28));}
  P.by=lift;P.hy=-cr*d.legL*.3;P.srx=.25*Math.max(0,cr)+.05;P.nrx=-.2*Math.max(0,cr);P.hz=-.04*Math.max(0,cr);
  for(const s of 'LR'){const k=castSide(s);P['f'+s]=[k*d.fx,d.an+lift+tuck*d.legL*.25,-tuck*.06];P['fp'+s]=lift>.01?.35*tuck+.15:0;
   P['h'+s]=[k*(.05+(.1+(c.hatR?c.hatR+.15-d.sx:0))*Math.max(0,arm)),-(d.armL*.85)+Math.max(0,arm)*d.armL*1.55,-.18*Math.max(0,-arm)+.15*Math.max(0,arm)];P['hf'+s]='s';P['g'+s]=arm>.5?'open':'relax';P['d'+s]=arm>.5?[k*.2,1,.2]:[0,-1,-.2];}
  if(lift>.01)P.ground=0;return P;},
 fall(c,t,o){const d=c.d,P=castBase(c);P.drop=0;P.ground=0;P.brx=-.35+.08*Math.sin(t*3);P.by=0;
  for(const s of 'LR'){const k=castSide(s),a=t*9+(s==='L'?0:CAST_PI);P['f'+s]=[k*d.fx*1.4,d.hipH-d.legL*(.72+.15*Math.sin(a)),.12+.14*Math.cos(a)];P['fp'+s]=.3;
   const b=t*7+(s==='L'?1:2.5);P['h'+s]=[k*(d.sx+.2+.08*Math.cos(b)),d.tor+.15+.12*Math.sin(b),.05+.08*Math.cos(b*.7)];P['hf'+s]='c';P['g'+s]='spread';P['t'+s]=[0,0,1];P['d'+s]=[k*.5,1,0];}P.nrx=-.15;return P;},
};
CAST_ACT.stand=CAST_ACT.idle;
// locomotion (walk/run/sneak treadmill, or world plants from walkTo)
function castLoco(c,t,o,kind){const d=c.d,v=o.speed??(kind==='run'?3.6:kind==='sneak'?.6:1.25),gt=c.gait(kind,v);if(o.stance)gt.s=o.stance;
 const p=o.phase??(t*v/gt.D),P=castBase(c),L=d.legL,run=kind==='run',sn=kind==='sneak';
 for(const s of 'LR'){const leg=c.legs.find(l=>l.n===s),u=fr(p+leg.off);let y,z,th;
  if(o.plants&&o.plants[s]){const q=o.plants[s],w=c.g.worldToLocal(q.p.clone());P['f'+s]=[w.x,w.y,w.z];P['fp'+s]=q.th;P['fy'+s]=q.yaw-c.g.rotation.y+(s==='L'?.07:-.07);P['fw'+s]=1;continue;}
  [y,z,th]=castStep(u,gt,c.foot);P['f'+s]=[leg.x*(run?.75:sn?1.35:1),y,z+leg.z];P['fp'+s]=th;}
 const a=2*CAST_PI*p;
 if(run){P.hy=-L*.09+L*.06*Math.abs(Math.sin(a+.6));P.srx=.28+(d.hunch*.5);P.hrx=.1;P.nrx=-.3;P.hry=-.16*Math.cos(a);P.sry=.2*Math.cos(a);
  for(const s of 'LR'){const k=castSide(s),sw=(s==='L'?-1:1)*Math.cos(a);P['h'+s]=[k*.03,-d.au*.95+.06*Math.max(0,sw)+.02,.12+.22*sw];P['hf'+s]='s';P['t'+s]=[k*.2,.4,1];P['d'+s]=[-k*.4,.3,1];P['g'+s]='fist';}}
 else if(sn){P.skx=c.F.coat?1.22:1;P.hy=-L*.22+L*.02*Math.cos(2*a);P.srx=.42;P.hrx=.1;P.nrx=-.42;P.hry=-.1*Math.cos(a);P.sry=.12*Math.cos(a);P.nry=.15*Math.sin(a*.5);
  for(const s of 'LR'){const k=castSide(s),sw=(s==='L'?-1:1)*Math.cos(a);P['h'+s]=[k*d.sx*.65,d.tor*.78+.03*sw,d.cr*d.cd+.12+.04*sw];P['hf'+s]='c';P['t'+s]=[-k*.4,.6,.6];P['d'+s]=[0,-.6,1];P['g'+s]='cup';}}
 else{const sF=gt.s;P.hy=-L*.035+L*.022*Math.cos(4*CAST_PI*(p-sF/2));P.hx=.014*Math.cos(a-sF*CAST_PI);P.hrz=-.035*Math.cos(a-sF*CAST_PI);P.hry=-.1*Math.cos(a);P.sry=.12*Math.cos(a);P.srx+=.06;P.nrx-=.04;P.nry=-.06*Math.cos(a);
  const A=Math.min(.28,.1+.1*v);for(const s of 'LR'){const k=castSide(s),sw=(s==='L'?-1:1)*Math.cos(a);P['h'+s]=[k*.04,-(d.armL+d.pl*.2)*.955+A*.3*sw*sw+.02*Math.max(0,sw),.03+A*sw];P['hf'+s]='s';P['d'+s]=[0,-1,.25*sw+.1];}P.elb=.25;}
 return P;}
function castPiv(z0,th,f){if(th<0)return [f.an*Math.cos(th)-f.hL*Math.sin(th),z0-f.hL+f.an*Math.sin(th)+f.hL*Math.cos(th)];return [f.an*Math.cos(th)+f.tL*Math.sin(th),z0+f.tL+f.an*Math.sin(th)-f.tL*Math.cos(th)];}
function castStanceTh(e,gt){return e<.16?-gt.hs*(1-ez(e/.16)):e>.7?gt.to*ez((e-.7)/.3):0;}
// one leg of the gait cycle at leg-phase u -> [ankle y, ankle z (rel. rest), pitch]
function castStep(u,gt,f){const S=gt.s,half=gt.D*S/2;
 if(u<S){const th=castStanceTh(u/S,gt);const[y,z]=castPiv(half-gt.D*u,th,f);return [y,z,th];}
 const w=(u-S)/(1-S),A=castPiv(-half,gt.to,f),B=castPiv(half,-gt.hs,f),e=ez(w);return [lerp(A[0],B[0],w)+gt.lift*Math.sin(CAST_PI*w)*(1-.3*w),lerp(A[1],B[1],e),lerp(gt.to,-gt.hs,ez(cl(w*1.3)))];}
// ---------- pose resolve / blend / apply ----------
const _cq=new THREE.Quaternion(),_cq2=new THREE.Quaternion(),_cm=new THREE.Matrix4(),_cv=CAST_V(),_cv2=CAST_V(),_cv3=CAST_V(),_cv4=CAST_V();
function castApplyBody(c,P){const B=c.B,d=c.d;B.body.position.set(P.bx,P.by,P.bz);B.body.rotation.set(P.brx,P.bry,P.brz);
 B.hips.position.set(P.hx,d.hipH+P.hy,P.hz);B.hips.rotation.set(P.hrx,P.hry,P.hrz,'YXZ');B.chest.rotation.set(P.srx,P.sry,P.srz,'YXZ');B.head.rotation.set(P.nrx,P.nry,P.nrz,'YXZ');}
function castResolve(c,P){castApplyBody(c,P);c.g.updateMatrixWorld(true);const inv=_cm.copy(c.g.matrixWorld).invert();
 for(const s of 'LR'){const f=P['hf'+s]||'s';if(f==='r')continue;
  if(f==='s'){const sh=c.B['sh'+s].getWorldPosition(_cv).applyMatrix4(inv);P['h'+s]=[sh.x+P['h'+s][0],sh.y+P['h'+s][1],sh.z+P['h'+s][2]];}
  else{const M=new THREE.Matrix4().multiplyMatrices(inv,c.B.chest.matrixWorld);const p=CAST_V(...P['h'+s]).applyMatrix4(M);P['h'+s]=[p.x,p.y,p.z];
   for(const k of['t','d']){const v=CAST_V(...(P[k+s]||[0,1,0])).transformDirection(M);P[k+s]=[v.x,v.y,v.z];}}
  P['hf'+s]='r';}return P;}
function castBlend(A,B,u){const o={};for(const k in A){const a=A[k],b=B[k]??a;if(typeof a==='number')o[k]=lerp(a,b??a,u);else if(Array.isArray(a))o[k]=a.map((v,i)=>lerp(v,b[i]??v,u));else if(typeof a==='string'&&(k[0]==='g'))o[k]=castBlendHS(a,b,u);else if(typeof a==='object'&&a&&k[0]==='g')o[k]=castBlendHS(a,b,u);else if(typeof a==='object'&&a)o[k]=castBlend(a,b||a,u);else o[k]=u<.5?a:b;}
 for(const k in B)if(!(k in o))o[k]=B[k];return o;}
function castBlendHS(a,b,u){a=castHS(a);b=castHS(b);return {c:lerp(a.c,b.c,u),ti:lerp(a.ti,b.ti,u),ix:lerp(a.ix,b.ix,u),sp:lerp(a.sp,b.sp,u)};}
function castPose(c,act,t,o){const TB=c.D.quad?CAST_QACT:CAST_ACT;if(typeof act==='object'&&act){const A=castPose(c,act.a,t,o);if(act.b===undefined)return A;const B=castPose(c,act.b,t,o);return castBlend(A,B,cl(act.u??0));}
 if(act.includes('+')){const[lo,up]=act.split('+');const L=(CAST_ACT[lo]||CAST_ACT.idle)(c,t,o),U=(CAST_ACT[up]||CAST_ACT.idle)(c,t,o);
  for(const s of 'LR')for(const k of['h','hf','t','d','g'])if(U[k+s]!==undefined)L[k+s]=U[k+s];L.srx+=U.srx-(c.d.hunch);L.nrx=Math.min(L.nrx,U.nrx);return castResolve(c,L);}
 const f=TB[act]||(console.error('no action '+act),TB.idle);const P=f(c,t,o);return c.D.quad?P:castResolve(c,P);}
// two-bone IK in world space; sets upper/lower bone quaternions so the middle joint bends toward 'pole'
function castIK(up,lo,S,T,a,b,pole,minK=.3){const d=_cv.subVectors(T,S);let L=d.length();const u=d.clone().divideScalar(L||1e-6);L=cl(L,Math.max(Math.abs(a-b)+1e-3,(a+b)*minK),(a+b)*.9995);
 const ca=(a*a+L*L-b*b)/(2*a*L),sa=Math.sqrt(Math.max(0,1-ca*ca));const n=pole.clone().addScaledVector(u,-pole.dot(u));if(n.lengthSq()<1e-8)n.set(0,0,1).addScaledVector(u,-u.z);n.normalize();
 const E=S.clone().addScaledVector(u,a*ca).addScaledVector(n,a*sa),Tc=S.clone().addScaledVector(u,L);
 const setB=(bone,from,to)=>{const y=_cv2.subVectors(from,to).normalize(),z=_cv3.copy(n).addScaledVector(y,-n.dot(y)).normalize(),x=_cv4.crossVectors(y,z);const wq=new THREE.Quaternion().setFromRotationMatrix(_cm.makeBasis(x,y,z));
  bone.parent.getWorldQuaternion(_cq);bone.quaternion.copy(_cq.invert().multiply(wq));bone.updateMatrixWorld(true);};
 setB(up,S,E);setB(lo,E,Tc);return Tc;}
function castOrient(bone,wq){bone.parent.getWorldQuaternion(_cq2);bone.quaternion.copy(_cq2.invert().multiply(wq));}
function castApply(c,P,o){const B=c.B,d=c.d,g=c.g;castApplyBody(c,P);g.updateMatrixWorld(true);const gq=g.getWorldQuaternion(new THREE.Quaternion());
 // feet targets (world), ground following
 const FT={};const gnd=o.ground&&P.ground!==0;
 for(const s of 'LR'){const f=P['f'+s];const w=g.localToWorld(CAST_V(...f));if(gnd&&!P['fw'+s]){w.y=o.ground(w.x,w.z)+f[1];}FT[s]=w;}
 // lower hips if a planted foot is out of reach
 if(P.drop){let dy=0;const Lm=(d.th+d.sh)*.985;for(const s of 'LR'){const H=B['hp'+s].getWorldPosition(CAST_V()),T=FT[s],h=Math.hypot(H.x-T.x,H.z-T.z);if(h<Lm){const need=(H.y-T.y)-Math.sqrt(Lm*Lm-h*h);if(need>dy)dy=need;}}
  dy=Math.min(dy,d.legL*.4);if(dy>0){B.hips.position.y-=dy;g.updateMatrixWorld(true);}c._drop=dy;}
 // legs
 const hipF=CAST_V(0,0,1).applyQuaternion(B.hips.getWorldQuaternion(new THREE.Quaternion()));
 const thighF=[];
 for(const s of 'LR'){const k=castSide(s),H=B['hp'+s].getWorldPosition(CAST_V());const pole=hipF.clone().add(CAST_V(k*.12,0,0).applyQuaternion(gq)).normalize();
  castIK(B['th'+s],B['sn'+s],H,FT[s],d.th,d.sh,pole,.28);
  const fq=gq.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(P['fp'+s]||0,P['fy'+s]||0,P['fr'+s]||0,'YXZ')));castOrient(B['ft'+s],fq);
  const td=CAST_V(0,-1,0).applyQuaternion(B['th'+s].quaternion);thighF.push(Math.atan2(td.z,-td.y));}
 if(B.skirt){const a=(thighF[0]+thighF[1])/2,sp=Math.abs(thighF[0]-thighF[1]);B.skirt.rotation.x=B.skL?0:-Math.max(0,a)*(c.skirtK||.6)*(P.skirt??1);B.skirt.scale.set(1+sp*.12,1,1+sp*(c.F.coat?.12:.25)+Math.max(0,a)*.1);
  if(B.skL){const k2=(c.skirtK||.6)*(P.skirt??1),k3=.85*Math.min(1.4,P.skirt??1);for(const[s,f]of[['L',thighF[0]],['R',thighF[1]]]){const r=Math.min(1.65,Math.max(0,a)*k2+((f>0?f:f*.8)-Math.max(0,a))*k3),K=c.skR;B['sk'+s].rotation.x=-r;
   const hug=K?cl((d.rt[0]*1.32+.01)/(K.r0*K.cd),.3,1):1,u=Math.max(P.drape||0,(P.hug||0)*ez(cl((r-.5)/.9))),fold=c.F.coat&&K?lerp(1,Math.min(1,(d.th+d.rt[1]*1.5)/K.L),(P.hug||0)*ez(cl((r-.5)/.9))):1;const ox=P.skx||1;B['sk'+s].scale.set((1+.1*u)*ox,fold,lerp(1,hug,u)*(1+(ox-1)*.7));}}}
 // hands
 g.updateMatrixWorld(true);const chq=B.chest.getWorldQuaternion(new THREE.Quaternion());
 for(const s of 'LR'){const k=castSide(s);let T=g.localToWorld(CAST_V(...P['h'+s]));if(o.hands&&o.hands[s])T=CAST_V(...o.hands[s]);
  const S=B['sh'+s].getWorldPosition(CAST_V());const pole=CAST_V(k*(P.elb??.75),-.35,-1).applyQuaternion(chq).normalize();
  // hand target is the grip/wrist: place wrist so that the palm centre reaches T
  castIK(B['ua'+s],B['fa'+s],S,T,d.au,d.al,pole,.34);
  const Tl=CAST_V(...(P['t'+s]||[0,0,1])).applyQuaternion(gq),Fl=CAST_V(...(P['d'+s]||[0,-1,0])).applyQuaternion(gq);
  const y=Fl.clone().negate().normalize(),th=Tl.clone().multiplyScalar(s==='R'?-1:1);const x=th.addScaledVector(y,-th.dot(y));if(x.lengthSq()<1e-6)x.set(1,0,0);x.normalize();const z=CAST_V().crossVectors(x,y);
  const hq=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
  // wrist limit (swing only)
  B['fa'+s].getWorldQuaternion(_cq);const loc=_cq.clone().invert().multiply(hq);const fd=CAST_V(0,-1,0).applyQuaternion(loc);const ang=fd.angleTo(CAST_V(0,-1,0)),mx=1.45;
  if(ang>mx){const sw=new THREE.Quaternion().setFromUnitVectors(CAST_V(0,-1,0),fd),tw=sw.clone().invert().multiply(loc);const sw2=new THREE.Quaternion().slerp(sw,mx/ang);loc.copy(sw2.multiply(tw));}
  B['hd'+s].quaternion.copy(loc);castHandShape(c,s,P['g'+s]||'relax');}
}
// keep hand targets out of the torso (root-local), only while the body is upright
function castAvoid(c,P){const d=c.d;if(Math.abs(P.brx)>.3||Math.abs(P.hrx)>.5)return;const K=c.skR;for(const s of 'LR'){const h=P['h'+s];const cy=d.hipH+P.hy;const y=h[1]-cy;if(y<(K?K.y0-K.L-.02:-.12)||y>d.wu+d.tor*.8)continue;
  let r=y<d.wu?d.wr*1.05:castChestR(d,y-d.wu)*1.0;if(K&&y<K.y0+.02){const u=cl((K.y0-y+d.pl+d.hl*.4)/K.L);r=Math.max(r,lerp(K.r0,K.r1,u)*1.06+d.pw*.15);}if(d.belly&&y>d.wu-.05&&y<d.wu+d.tor*.5)r*=1+d.belly*.18;const rx=r+d.pw*.55,rz=r*(K&&y<K.y0+.02?K.cd:d.cd)+d.pd*.6+(d.belly&&y<d.wu+d.tor*.5?d.cr*d.belly*.4:0);
  const dx=h[0]-P.hx,dz=h[2]-P.hz,e=dx*dx/(rx*rx)+dz*dz/(rz*rz);if(e<1){const f=1/Math.sqrt(Math.max(e,1e-4));h[0]=P.hx+dx*f;h[2]=P.hz+dz*f;}}}
function castApi(c){c._ph=(c.name.length*1.37)%6.28;c._bo=(c.name.charCodeAt(0)*.71)%3.7;
 c.set=(act,t=0,o={})=>{c._t=t;c._talk=false;c._look=o.look?o.look:null;const P=castPose(c,act,t,o);if(!c.D.quad)castAvoid(c,P);
  if(c.D.quad)castQApply(c,P,o);else castApply(c,P,o);
  // head look + gaze
  const L=c._look||c._fxo.look;let lp=L?CAST_V(...L):null;
  if(lp&&!c.D.quad){c.g.updateMatrixWorld(true);const hp=c.B.head.getWorldPosition(CAST_V());const lo=c.B.chest.worldToLocal(lp.clone()).sub(c.B.chest.worldToLocal(hp.clone()));
   const yaw=cl(Math.atan2(lo.x,lo.z),-1.1,1.1),pit=cl(Math.atan2(lo.y,Math.hypot(lo.x,lo.z)),-.5,.6);c.B.head.rotation.y+=yaw*.75;c.B.head.rotation.x-=pit*.6;}
  if(!c.D.quad){c.B.head.rotation.x+=(c._fx.hd||0);c.B.head.rotation.z+=(c._fx.hz||0)*castSide('L');}
  if(c.B.hat){const lieU=typeof act==='string'?(act.startsWith('lie')?1:0):act&&act.a!==undefined?lerp(String(act.a).startsWith('lie')?1:0,String(act.b).startsWith('lie')?1:0,act.u??0):0;
   c.B.hat.quaternion.identity();c.B.hat.position.set(0,0,0);
   if(c.hatR&&c.hatO&&lieU>.5){// lying: the wide hat has rolled off and lies flat on the floor beside the head (crown up)
    c.g.updateMatrixWorld(true);const gq=c.g.getWorldQuaternion(new THREE.Quaternion()),hw=c.B.head.localToWorld(CAST_V(...c.hc)),hr=c.d.hr;
    const W=hw.clone().add(CAST_V(-(c.hatR*.55+hr*1.05),0,-hr*.7).applyQuaternion(gq));W.y=c.g.position.y+.012;
    const Q=gq.clone().multiply(new THREE.Quaternion().setFromAxisAngle(CAST_V(0,1,0),.7)).multiply(new THREE.Quaternion().setFromAxisAngle(CAST_V(1,0,0),-c.hatO.tilt));
    const pos=W.sub(CAST_V(...c.hatO.p).applyQuaternion(Q)),M=new THREE.Matrix4().compose(pos,Q,CAST_V(1,1,1));c.B.head.updateMatrixWorld(true);
    M.premultiply(c.B.head.matrixWorld.clone().invert());M.decompose(c.B.hat.position,c.B.hat.quaternion,CAST_V());}
   else if(c.hatR&&c.hatO&&String(act.a??act).startsWith('climb')){// climbing: a wide hat is pushed to the back of the head so the brim clears the ladder
    const q=new THREE.Quaternion().setFromAxisAngle(CAST_V(1,0,0),-cl((c.hatR-c.d.hr*1.25)/(c.d.hr*.9),0,1)*.75),pv=CAST_V(0,c.hatO.p[1],-c.d.hr*.95);c.B.hat.quaternion.copy(q);c.B.hat.position.copy(pv).sub(pv.clone().applyQuaternion(q));}}
  // scarf tails
  if(c.scarf){const sp=o.speed??(String(act).includes('run')?3.5:String(act).includes('walk')?1.2:0);c.g.updateMatrixWorld(true);const cq=c.B.chest.getWorldQuaternion(new THREE.Quaternion()),gq=c.g.getWorldQuaternion(new THREE.Quaternion());
  for(const T of c.scarf){const wd=CAST_V(0,-1,0).add(CAST_V(T.off?.1:-.05,0,-(.16+Math.min(1.6,sp*.5))).applyQuaternion(gq)).add(CAST_V(0,0,-.12-Math.min(.25,sp*.1)).applyQuaternion(cq)).normalize();const ld=wd.applyQuaternion(cq.clone().invert());
   T.segs.forEach((q,j)=>{const fl=Math.sin(t*(4+sp*2)-j*.9+T.off*3)*(.05+.06*sp);if(j===0){q.quaternion.setFromUnitVectors(CAST_V(0,-1,0),ld);q.rotateX(fl*.5);}else q.rotation.set(-.05*Math.max(0,1-sp*.5)+Math.min(.15,sp*.04)+fl,0,fl*.3);});}}
  c.g.updateMatrixWorld(true);castGaze(c,lp);castApplyFace(c,t);return c;};
 c.face=(e,o={})=>{c._fx=castFxResolve(e);c._fxo=o;if(e==='talk'||(e&&e.a==='talk'))c._fxo={...o,talk:true};castApplyFace(c,c._t);return c;};
 c.hold=(obj,side='R')=>{if(side==='C'){const bb=new THREE.Box3().setFromObject(obj),sz=bb.getSize(CAST_V());c._carry=[sz.x,sz.y,sz.z];const d=c.d;
   const an=c.B.carry||(c.B.carry=G(c.B.chest));an.position.set(0,d.tor*.42,d.cr*d.cd+d.cr*.27*d.belly+sz.z*.5+.02);obj.position.set(0,0,0);obj.rotation.set(0,0,0);an.add(obj);c.held.C=obj;return c;}
  const an=c.B['grip'+side];obj.position.set(0,0,0);obj.rotation.set(0,0,0);if(obj.parent)obj.parent.remove(obj);obj.updateMatrixWorld(true);{const bb=new THREE.Box3().setFromObject(obj);(c._top||(c._top={}))[side]=bb.max.y;(c._pw||(c._pw={}))[side]=Math.max(-bb.min.x,bb.max.x,-bb.min.z,bb.max.z);}an.add(obj);c.held[side]=obj;return c;};
 c.drop=(side='R')=>{const o=c.held[side];if(o){c.g.parent.attach(o);delete c.held[side];if(side==='C')c._carry=null;}return o;};
 c.handPos=(side='R')=>{c.g.updateMatrixWorld(true);return (c.B['grip'+side]||c.B['hd'+side]).getWorldPosition(CAST_V());};
 Object.defineProperty(c,'footY',{get(){c.g.updateMatrixWorld(true);let m=1e9;for(const l of c.legs){const f=c.B['ft'+l.n];if(!f)continue;const p=f.localToWorld(CAST_V(0,-(c.foot.an),0));m=Math.min(m,p.y);}return m;}});
 c.blend=(a,b,u,t,o)=>c.set({a,b,u},t,o);}
// =============================================================================================
// QUADRUPEDS (dog, cat)
// =============================================================================================
function castMkQuad(name,D,parent){const s=D.s||1,c={name,D,g:G(parent),B:{},held:{},_t:0,_fx:castFxResolve('neutral'),_fxo:{},_key:''};
 const d={bl:.5*s*(D.bodyL||1),bh:.17*s,bw:.15*s*(D.bodyW||1),hipH:.36*s*(D.legS||1),u1:.17*s*(D.legS||1),u2:.17*s*(D.legS||1),pr:.042*s,hr:.15*s*(D.headS||1),an:.042*s};c.d=d;d.legL=d.u1+d.u2;d.H=d.hipH+d.bh+d.hr*2;
 const B=c.B,fur=castMat(D.c,'cloth'),fur2=castMat(D.c2??D.c,'cloth'),ink=.009*s;c.M={sk:fur};
 B.body=G(c.g);B.hips=G(B.body,[0,d.hipH,0]);B.chest=G(B.hips,[0,0,0]);
 let p=new CAST_P();p.sph(1,fur,[0,.01,d.bl*.24],[d.bw*1.02,d.bh*1.05,d.bl*.34]);p.sph(1,fur,[0,0,0],[d.bw*.94,d.bh*.95,d.bl*.42]);p.sph(1,fur,[0,.005,-d.bl*.26],[d.bw*.98,d.bh*.98,d.bl*.3]);if(D.belly)p.sph(1,fur2,[0,-d.bh*.32,d.bl*.12],[d.bw*.8,d.bh*.62,d.bl*.4]);
 if(D.spots)for(const q of D.spots)p.sph(d.bh*q[3],castMat(D.c3??0x3a2418,'cloth'),[q[0]*d.bh,q[1]*d.bh,q[2]*d.bl],[1.1,.4,1.1]);
 p.done(B.hips,ink);
 // neck/head
 B.neck=G(c.g,[0,0,0]);B.head=G(c.g);
 p=new CAST_P();p.seg([0,0,0],[0,d.hr*.9,d.hr*.4],d.bh*.62,d.bh*.5,fur);if(D.collar)p.a(new THREE.TorusGeometry(1,.16,8,24),castMat(D.collar,'plastic'),castM([0,d.hr*.3,d.hr*.16],[CAST_PI/2-.5,0,0],d.bh*.62));p.done(B.neck,ink);
 const hr=d.hr;c.hc=[0,0,0];p=new CAST_P();p.sph(hr,fur,[0,0,0],[1,.92,.95]);
 const sn=D.snout??1;p.sph(1,fur2,[0,-hr*.28,hr*.72*sn],[hr*.48*sn,hr*.36,hr*.5*sn]);p.sph(hr*.14,castMat(0x1a1210,'gloss'),[0,-hr*.12,hr*(.72+.48)*sn-hr*.04],[1.2,.85,.9]);
 if(D.ears==='flop')for(const k of[1,-1])p.seg([k*hr*.72,hr*.45,-hr*.05],[k*hr*1.0,-hr*.5,-hr*.05],hr*.22,hr*.3,castMat(D.c3??D.c,'cloth'));
 if(D.ears==='point')for(const k of[1,-1]){p.a(new THREE.ConeGeometry(hr*.32,hr*.6,12),fur,castM([k*hr*.55,hr*.85,-hr*.08],[0,0,-k*.3]));p.a(new THREE.ConeGeometry(hr*.18,hr*.38,10),castMat(0xf2a0a8,'cloth'),castM([k*hr*.55,hr*.8,-hr*.0],[.1,0,-k*.3]));}
 if(D.whisk)for(const k of[1,-1])for(let i=0;i<3;i++)p.seg([k*hr*.3,-hr*.25,hr*1.0],[k*hr*(.9+.05*i),-hr*(.2+.1*(i-1)),hr*.95],.003,.003,castMat(0xf8f8f8,'plastic'),false);
 c.F={head:p.done(B.head,ink)};
 // jaw (opens to bark/meow), tongue
 B.jaw=G(B.head,[0,-hr*.38,hr*.3]);p=new CAST_P();p.sph(1,fur2,[0,-hr*.04,hr*.38*sn],[hr*.36*sn,hr*.14,hr*.4*sn]);p.done(B.jaw,ink*.8);
 const tg=new THREE.Mesh(CAST_SPHL,castMat(0xf07080,'gloss'));tg.scale.set(hr*.18,hr*.04,hr*.3);tg.position.set(0,-hr*.02,hr*.5*sn);B.jaw.add(tg);c.tongue=tg;
 // eyes
 c.eyes=[];const iris=castMat(D.eyeC??0x3a2010,'eye'),pup=castMat(0x080606,'eye'),wht=castMat(0xffffff,'eye'),hlM=new THREE.MeshBasicMaterial({color:0xffffff}),lidM=castMat(D.c,'cloth'),eink=CAST_ink(.07);
 for(const k of[1,-1]){const yaw=k*.42,pit=.12,dir=CAST_V(Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit));const E=G(B.head);E.position.copy(dir.clone().multiplyScalar(hr*.86));E.quaternion.setFromUnitVectors(CAST_V(0,0,1),dir);
  const S=G(E);S.scale.set(hr*.2,hr*.23,hr*.14);S.add(new THREE.Mesh(CAST_SPH,D.catEye?iris:wht));S.add(new THREE.Mesh(CAST_SPH,eink));const gz=G(S);
  const ir=new THREE.Mesh(new THREE.SphereGeometry(1.025,24,10,0,2*CAST_PI,0,D.catEye?1.3:.7),D.catEye?castMat(D.eyeC,'eye'):iris);ir.rotation.x=CAST_PI/2;gz.add(ir);
  const pu=new THREE.Mesh(new THREE.SphereGeometry(1.035,20,8,0,2*CAST_PI,0,.42),pup);pu.rotation.x=CAST_PI/2;gz.add(pu);if(D.catEye){pu.userData.sx=.45;pu.userData.sz=1.4;}
  const h1=new THREE.Mesh(CAST_SPHL,hlM);h1.scale.set(.22,.2,.1);h1.position.set(.22,.3,.97);gz.add(h1);
  const lp=G(S);const lu=new THREE.Mesh(new THREE.SphereGeometry(1.09,24,12,0,2*CAST_PI,0,CAST_PI/2),lidM);lu.add(new THREE.Mesh(lu.geometry,eink));lp.add(lu);const ll=new THREE.Mesh(new THREE.SphereGeometry(1.075,24,12,0,2*CAST_PI,CAST_PI/2,CAST_PI/2),lidM);ll.add(new THREE.Mesh(ll.geometry,eink));lp.add(ll);
  c.eyes.push({E,S,gz,ir,pu,ht:new THREE.Group(),lp,lu,ll,k});}
 // brows for expression: small fur tufts above eyes
 c.brows=[1,-1].map(k=>{const b=G(B.head,[k*hr*.42,hr*.62,hr*.7]);const m=new THREE.Mesh(CAST_SPHL,castMat(D.c3??new THREE.Color(D.c).multiplyScalar(.6).getHex(),'cloth'));m.scale.set(hr*.16,hr*.05,hr*.06);b.add(m);b.k=k;return b;});
 // tail chain
 c.tail=[];let par=G(B.hips,[0,d.bh*.4,-d.bl*.48]);const tn=6,tl=(D.tailL||.3)*s/tn;for(let i=0;i<tn;i++){const q=new CAST_P();q.a(castCapG(d.bh*(.3-.03*i)*(D.tailW||1),d.bh*(.27-.03*i)*(D.tailW||1),tl),i===tn-1&&D.tailTip?castMat(D.tailTip,'cloth'):fur);q.done(par,ink*.8);c.tail.push(par);par=G(par,[0,-tl,0]);}
 // legs: front (FL,FR) and hind (HL,HR)
 c.legs=[];const lc=castMat(D.legC??D.c,'cloth'),pc=castMat(D.paw??D.c2??D.c,'cloth');
 for(const[n,fz,k]of[['FL',1,1],['FR',1,-1],['HL',-1,1],['HR',-1,-1]]){const hp=G(B.hips,[k*d.bw*.55,-d.bh*.3,fz*d.bl*.34]);
  const u=G(hp),l=G(u,[0,-d.u1,0]),f=G(l,[0,-d.u2,0]);let q=new CAST_P();q.a(castCapG(d.bh*.42,d.bh*.3,d.u1),lc);q.done(u,ink*.9);q=new CAST_P();q.a(castCapG(d.bh*.3,d.bh*.24,d.u2),lc);q.done(l,ink*.9);
  q=new CAST_P();q.sph(1,pc,[0,-d.an+d.pr*.62,d.pr*.35],[d.pr*1.05,d.pr*.68,d.pr*1.3]);q.done(f,ink*.8);
  B['hp'+n]=hp;B['th'+n]=u;B['sn'+n]=l;B['ft'+n]=f;c.legs.push({n,x:k*d.bw*.55,z:fz*d.bl*.34,off:{FL:.25,FR:.75,HL:0,HR:.5}[n],front:fz>0});}
 c.foot={an:d.an,tL:0,hL:0};c.gait=(kind,v)=>{const L=d.legL;v=Math.max(.05,v);if(kind==='run')return {kind,D:L*cl(2.4+.35*v/L,2.6,5),s:.32,lift:L*.32,hs:0,to:0,quad:'gallop',offs:{FL:.0,FR:.1,HL:.5,HR:.6}};return {kind:'walk',D:L*cl(1.2+.4*v/L,1.3,2.4),s:.62,lift:L*.22,hs:0,to:0};};
 castApi(c);c.set('idle',0);c.face('neutral');return c;}
const CAST_QACT={
 idle(c,t,o){const P=castQBase(c);const b=Math.sin(t*2.2+c._ph);P.by=.004*b;P.tail=.35+.25*Math.sin(t*(o.wag?14:2.2));P.nrx=.04*b;P.nry=.15*Math.sin(t*.45+c._ph);return P;},
 talk(c,t,o){const P=CAST_QACT.idle(c,t,o);P.jaw=Math.max(0,Math.sin(t*9))*.45;P.nrx-=.1*Math.max(0,Math.sin(t*9));c._talk=false;return P;},
 sit(c,t,o){const d=c.d,P=castQBase(c);P.brx=-.62;P.by=-d.hipH*.38;P.bz=-d.bl*.12;P.nrx=.5;P.tail=.1+.15*Math.sin(t*2);
  P.f.HL=[d.bw*.75,d.an,-d.bl*.02];P.f.HR=[-d.bw*.75,d.an,-d.bl*.02];P.f.FL=[d.bw*.5,d.an,d.bl*.36];P.f.FR=[-d.bw*.5,d.an,d.bl*.36];P.hindFold=1;return P;},
 lie(c,t,o){const d=c.d,P=castQBase(c);P.by=-(d.hipH-d.bh*1.0);P.nrx=.2;P.tail=.0;const fold=d.legL*.55;
  P.f.FL=[d.bw*.55,d.an,d.bl*.36+d.legL*.85];P.f.FR=[-d.bw*.55,d.an,d.bl*.36+d.legL*.85];P.f.HL=[d.bw*1.25,d.an,-d.bl*.2];P.f.HR=[-d.bw*1.25,d.an,-d.bl*.2];P.lying=1;return P;},
 walk(c,t,o){return castQLoco(c,t,o,'walk');},run(c,t,o){return castQLoco(c,t,o,'run');},
};
CAST_QACT.sneak=CAST_QACT.walk;CAST_QACT.stand=CAST_QACT.idle;
function castQBase(c){const d=c.d,P={bx:0,by:0,bz:0,brx:0,bry:0,brz:0,nrx:0,nry:0,nrz:0,jaw:0,tail:.4,f:{},fp:{}};for(const l of c.legs)P.f[l.n]=[l.x,d.an,l.z];return P;}
function castQLoco(c,t,o,kind){const d=c.d,v=o.speed??(kind==='run'?3:.9),gt=c.gait(kind,v),p=o.phase??(t*v/gt.D),P=castQBase(c),a=2*CAST_PI*p;
 const off=gt.offs||null;
 for(const l of c.legs){if(o.plants&&o.plants[l.n]){const w=c.g.worldToLocal(o.plants[l.n].p.clone());P.f[l.n]=[w.x,w.y,w.z];P.fw=1;continue;}
  const u=fr(p+(off?off[l.n]:l.off));const[y,z]=castStep(u,gt,c.foot);P.f[l.n]=[l.x,y,z+l.z];}
 if(gt.quad){P.brx=.12*Math.sin(a*1);P.by=d.hipH*.06*Math.sin(a*2);P.nrx=-.15*Math.sin(a);}else{P.by=.008*Math.cos(a*2);P.brz=.03*Math.sin(a);P.nry=.06*Math.sin(a);}
 P.tail=(kind==='run'?.9:.5)+.3*Math.sin(t*(o.wag?14:5));return P;}
function castQApply(c,P,o){const B=c.B,d=c.d,g=c.g;B.body.position.set(P.bx,P.by,P.bz);B.body.rotation.set(P.brx,P.bry,P.brz);g.updateMatrixWorld(true);const gq=g.getWorldQuaternion(new THREE.Quaternion());
 // neck & head follow the chest end of the body
 const nb=B.hips.localToWorld(CAST_V(0,d.bh*.35,d.bl*.42)),nl=g.worldToLocal(nb.clone());B.neck.position.copy(nl);B.neck.rotation.set(P.brx*.5-.25,0,0);
 B.head.position.set(nl.x,nl.y+d.hr*1.05,nl.z+d.hr*.42);B.head.rotation.set(P.nrx-P.brx*.25+(c._fx.hd||0)*.6,P.nry,P.nrz,'YXZ');
 B.jaw.rotation.x=Math.max(P.jaw||0,(c._fx.mo||0)*.4+(c._fxo.open??0)*.5);c.tongue.visible=(B.jaw.rotation.x>.12)||(c._fx.mg||0)>.4;
 for(const b of c.brows){b.rotation.z=b.k*(-(c._fx.bA||0)*.35);b.position.y=d.hr*.62+((b.k>0?c._fx.bL:c._fx.bR)||0)*d.hr*.08;}
 c.tail.forEach((q,i)=>{q.rotation.set(i===0?-(CAST_PI*.5+P.tail*.9):-.12*P.tail,0,i===0?0:.25*Math.sin(c._t*(o.wag?14:3)-i*.7)*(o.wag?1.6:.4));});
 g.updateMatrixWorld(true);const hipQ=B.hips.getWorldQuaternion(new THREE.Quaternion());
 for(const l of c.legs){const f=P.f[l.n];const w=g.localToWorld(CAST_V(...f));if(o.ground&&!P.fw)w.y=o.ground(w.x,w.z)+f[1];
  const H=B['hp'+l.n].getWorldPosition(CAST_V());let pole=CAST_V(0,0,l.front?1:-1).applyQuaternion(hipQ);if(P.hindFold&&!l.front)pole=CAST_V(0,.6,1).applyQuaternion(gq);if(P.lying)pole=CAST_V(0,1,l.front?-.2:1).applyQuaternion(gq);
  castIK(B['th'+l.n],B['sn'+l.n],H,w,d.u1,d.u2,pole.normalize(),.18);castOrient(B['ft'+l.n],gq.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,0))));}}
// quad face: lids + brows + jaw (shares the biped param table)
// =============================================================================================
// HELPERS: walkTo (planted feet along a path), climbTo, faceToward
// =============================================================================================
const CAST_PATHS=new WeakMap();
function castPath(path){let P=CAST_PATHS.get(path);if(P)return P;const pts=path.map(q=>q.length>2?{x:q[0],y:q[1],z:q[2]}:{x:q[0],y:null,z:q[1]});const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z));
 P={pts,cum,len:cum[cum.length-1]};CAST_PATHS.set(path,P);return P;}
function castPathPos(P,dd){dd=cl(dd,0,P.len);let i=1;while(i<P.pts.length-1&&P.cum[i]<dd)i++;const a=P.pts[i-1],b=P.pts[i]||a,L=(P.cum[i]-P.cum[i-1])||1,u=cl((dd-P.cum[i-1])/L);return {x:lerp(a.x,b.x,u),z:lerp(a.z,b.z,u),y:a.y==null?null:lerp(a.y,b.y??a.y,u)};}
function castPathYaw(P,dd){const w=.45;const a=castPathPos(P,dd-w),b=castPathPos(P,dd+w);if(Math.hypot(b.x-a.x,b.z-a.z)<1e-5){const q=P.pts[P.pts.length-1],p=P.pts[Math.max(0,P.pts.length-2)];return Math.atan2(q.x-p.x,q.z-p.z);}return Math.atan2(b.x-a.x,b.z-a.z);}
function walkTo(c,t,path,speed=1.25,ground=null,o={}){const P=castPath(path),kind=o.gait||(speed>2.6?'run':'walk'),gt=c.gait(kind,speed),D=gt.D,ta=o.accel??.45,dl=gt.s/2;
 const dv=t<=0?0:t<ta?speed*t*t/(2*ta):speed*(t-ta/2);const b=Math.min(P.len*.5,speed*.25);let dr=dv;if(dv>P.len-b){const x=dv-(P.len-b);dr=x<2*b?P.len-b+b*(x/(2*b))*(2-x/(2*b)):P.len;}
 const rootAt=dd=>{const p=castPathPos(P,dd),y=p.y!=null?p.y:ground?ground(p.x,p.z):c.g.position.y;return {x:p.x,y,z:p.z,yaw:castPathYaw(P,dd)};};
 const R=rootAt(dr);c.g.position.set(R.x,R.y,R.z);c.g.rotation.y=R.yaw;
 const ph=dv/D+dl,plants={};let dF=0;
 const offOf=leg=>gt.offs?gt.offs[leg.n]:leg.off;
 const plantAt=(leg,k)=>{const dm=cl((k-offOf(leg)+gt.s/2-dl)*D,0,P.len),r=rootAt(dm),cs=Math.cos(r.yaw),sn=Math.sin(r.yaw);const x=r.x+leg.x*cs+leg.z*sn,z=r.z-leg.x*sn+leg.z*cs;const y=(ground?ground(x,z):r.y);return {x,y,z,yaw:r.yaw,dm};};
 for(const leg of c.legs){const off=offOf(leg),q=ph+off;let k=Math.floor(q),u=q-k;const kCap=Math.ceil(P.len/D+off-gt.s/2+dl-1e-9);dF=Math.max(dF,(kCap-off+gt.s/2-dl)*D);
  if(k>kCap||(k===kCap&&u>=gt.s/2)){k=kCap;u=gt.s/2;}
  const f=c.foot,pv=(pl,th)=>{const[y,z]=castPiv(0,th,f),cs=Math.cos(pl.yaw),sn=Math.sin(pl.yaw);return CAST_V(pl.x+z*sn,pl.y+y,pl.z+z*cs);};
  if(u<gt.s){const pl=plantAt(leg,k),th=castStanceTh(u/gt.s,gt);plants[leg.n]={p:pv(pl,th),th,yaw:pl.yaw};}
  else{const w=(u-gt.s)/(1-gt.s),A=plantAt(leg,k),Bp=plantAt(leg,k+1),pa=pv(A,gt.to),pb=pv(Bp,-gt.hs),e=ez(w);const p=pa.clone().lerp(pb,e);p.y=lerp(pa.y,pb.y,w)+gt.lift*Math.sin(CAST_PI*w)*(1-.3*w);
   plants[leg.n]={p,th:lerp(gt.to,-gt.hs,ez(cl(w*1.3))),yaw:lerp(A.yaw,Bp.yaw,e)};}}
 const u0=ez(cl(dv/(D*.3))),ui=ez(cl((dv-dF)/(speed*.5+.2)));const end=o.end||'idle',st=o.start||'idle';
 const act=u0<1?{a:st,b:kind,u:u0}:kind;c.set(ui>0?{a:act,b:end,u:ui}:act,t,{...o,speed,phase:ph,plants,ground});c._walkDone=ui>=1;return c;}
function climbTo(c,t,o){// o: base [x,y,z] (foot of ladder, ground), yaw, height, speed, rung
 const sp=o.speed??.4,h=cl((t)*sp,0,o.height??3);c.g.position.set(o.base[0],o.base[1]+h,o.base[2]);c.g.rotation.y=o.yaw??0;c.set('climb',t,{...o,h});return c;}
function faceToward(c,pt){const p=Array.isArray(pt)?{x:pt[0],z:pt[2]}:pt;c.g.rotation.y=Math.atan2(p.x-c.g.position.x,p.z-c.g.position.z);return c;}
// =============================================================================================
// THE CAST (fixed signature looks: never change these)
// =============================================================================================
const CAST={
 pip:{title:'Pip',desc:'The channel hero: 10-year-old adventurer. Brown leather aviator cap with brass goggles, teal zip jacket, long yellow scarf, brown gloves, khaki trousers, laced brown boots.',
  age:'kid',skin:0xf2c7a0,eyeC:0x3a6a9a,browC:0x6a3a1a,hair:{s:'cap',c:0x7a4420,th:1.5},hat:{s:'aviator',c:0x8a5530},
  top:{c:0x1f9e9a,sl:'long',zip:0xd8dde0,collar:{c:0x1a8480},cuffC:0x177d79},bot:{kind:'pants',c:0xc8a878,cuff:0xb89868,beltC:0x5a3a20},shoe:{kind:'boot',c:0x6a4024,sole:0x2a1a12,laces:0xe8dcc0,shaft:.45},glove:0x6e4426,cuffG:0x5a361c,acc:[['scarf',{c:0xffc81a}]]},
 ada:{title:'Dr. Ada Volt',desc:'Scientist: tall woman, deep brown skin, big black afro puff, round glasses, white lab coat over a purple shirt, dark trousers, black shoes.',
  age:'adult',hs:1.02,skin:0x7a4a30,eyeC:0x2a1a10,browC:0x1a1010,lash:1,hair:{s:'puff',c:0x1c1414,th:1.45},
  top:{c:0xf6f6f2,sl:'long',front:{c:0x7a3aa8,w:.3},collar:{c:0xffffff},coat:{len:.62,c:0xf6f6f2,gap:.4}},bot:{kind:'pants',c:0x2a2a36},shoe:{kind:'shoe',c:0x1a1a1a},acc:[['glasses',{c:0x2a2a2a}],['namebadge',{}],['earrings',{}]]},
 rose:{title:'Granny Rose',desc:'Grandma: short and round, white hair in a bun, half-moon glasses, pink cardigan over a cream blouse, pearl necklace, lavender skirt, brown shoes.',
  age:'adult',hs:.88,wd:1.22,belly:.5,hunch:.12,skin:0xf4d2c0,eyeC:0x5a7a9a,browC:0xd8d8d8,lash:1,hair:{s:'bun',c:0xf0f0f4,th:1.55},
  top:{c:0xf08aa8,mk:'knit',tx:'knit',sl:'long',front:{c:0xfff4e0,w:.3,edge:0xe07a98},buttons:{n:4,cols:[.33],c:0xffffff}},bot:{kind:'skirt',c:0x9a86c8,len:.78*.36,legs:0xe8c8b4,flare:1.3},shoe:{kind:'shoe',c:0x7a4a2a},acc:[['glasses',{c:0xb08840,half:1}],['pearls',{}]]},
 hank:{title:'Farmer Hank',desc:'Farmer: big, tan, ginger beard, straw hat, red plaid shirt rolled at the elbow, blue denim overalls, brown work boots.',
  age:'adult',hs:1.04,wd:1.28,belly:.6,skin:0xe0a882,eyeC:0x4a6a3a,browC:0x8a3416,hair:{s:'cap',c:0x8a3416},hat:{s:'straw'},
  top:{c:0xd83a30,tx:'plaid',sl:'short'},bot:{kind:'pants',c:0x3a6aa8,tx:'denim',cuff:0x3a6aa8,belt:false},shoe:{kind:'boot',c:0x6a4024,shaft:.3},acc:[['straps',{c:0x3a6aa8,tx:'denim'}],['beard',{c:0x8a3416}]]},
 marco:{title:'Chef Marco',desc:'Chef: olive skin, round belly, black curly moustache, tall white toque, white double-breasted chef jacket, red neckerchief, grey check trousers, black clogs.',
  age:'adult',wd:1.3,belly:1,skin:0xd8a880,eyeC:0x3a2a1a,browC:0x1a1410,hair:{s:'cap',c:0x1a1410},hat:{s:'toque'},
  top:{c:0xffffff,sl:'long',buttons:{n:4,cols:[.3,-.3],c:0x202020,y0:.18,y1:.34},cuffC:0xf0f0f0},bot:{kind:'pants',c:0xa8a8a8,tx:'check'},shoe:{kind:'clog',c:0x1a1a1a},acc:[['neckerchief',{c:0xd02a2a}],['moustache',{c:0x1a1410,curl:1,s:1.1}]]},
 kim:{title:'Officer Kim',desc:'Police officer: East Asian woman, black hair in a low bun, navy uniform shirt with gold badge, navy peaked cap, black duty belt, navy trousers, black shoes.',
  age:'adult',hs:.97,skin:0xf0c8a0,eyeC:0x2a1a12,browC:0x141010,lash:1,hair:{s:'lowbun',c:0x141012},hat:{s:'police'},
  top:{c:0x24365e,sl:'long',collar:{c:0x24365e},buttons:{n:4,c:0xd8c060}},bot:{kind:'pants',c:0x1c2a48,belt:false},shoe:{kind:'shoe',c:0x111111},acc:[['badge',{}],['belt',{pouch:1}]]},
 sam:{title:'Dr. Sam',desc:'Doctor: brown-skinned man, short black hair, teal scrubs top and trousers, stethoscope round the neck, white sneakers.',
  age:'adult',skin:0x9a6040,eyeC:0x2a1a10,browC:0x141010,hair:{s:'cap',c:0x141010,th:1.45},
  top:{c:0x2ab0a0,sl:'short',front:{c:0x24988a,w:.12,y0:.7*.44,y1:.44}},bot:{kind:'pants',c:0x2ab0a0,belt:false},shoe:{kind:'sneaker',c:0xf4f4f4,stripe:0x2ab0a0},acc:[['stethoscope',{}],['namebadge',{}]]},
 bruno:{title:'Bruno',desc:'Construction worker: big, light skin, brown beard, yellow hard hat, orange hi-vis vest with silver stripes over a grey T-shirt, jeans, tan work boots, tan gloves.',
  age:'adult',hs:1.06,wd:1.35,skin:0xf0c0a0,eyeC:0x4a3a2a,browC:0x5a3a20,jaw:1.05,hair:{s:'cap',c:0x5a3a20},hat:{s:'hardhat'},
  top:{c:0x8a8e94,sl:'short'},bot:{kind:'pants',c:0x3a5a8a,tx:'denim',beltC:0x3a2a1a},shoe:{kind:'boot',c:0xc08a4a,sole:0x3a2a1a},glove:0xd8b078,acc:[['vest',{c:0xff7a12,stripes:[.3,.55]}],['beard',{c:0x5a3a20,s:.9}]]},
 harper:{title:'Ms. Harper',desc:'Teacher: freckled woman with an auburn bob, mustard sweater with a white collar, brown pleated skirt, dark tights, red shoes.',
  age:'adult',hs:.98,skin:0xf6d4b8,eyeC:0x3a7a4a,browC:0x8a3a1a,lash:1,freckles:1,hair:{s:'bob',c:0xa0401c},
  top:{c:0xe0a020,mk:'knit',tx:'knit',sl:'long',collar:{c:0xffffff}},bot:{kind:'skirt',c:0x7a4a2a,len:.36*.82,legs:0x3a2a2a,flare:1.32},shoe:{kind:'shoe',c:0xc02a2a},acc:[]},
 cosmo:{title:'Cosmo',desc:'Astronaut: white puffy spacesuit with orange shoulder stripes, chest control panel, blue flag patch, life-support backpack, white gloves, chunky white boots, clear bubble helmet.',
  age:'adult',lw:1.32,wd:1.2,skin:0xc89070,eyeC:0x2a1a10,browC:0x2a1a10,hair:{s:'cap',c:0x2a1a10,th:1.45},hat:{s:'astro'},
  top:{c:0xf2f4f6,mk:'plastic',sl:'long',cuffC:0xff8a20,stripes:{y:[.78],c:0xff8a20,mk:'plastic'}},bot:{kind:'pants',c:0xf2f4f6,mk:'plastic',belt:false},shoe:{kind:'astro',c:0xf2f4f6,sole:0x6a6e76,mk:'plastic',w:1.25},glove:0xf6f6f6,gloveMk:'plastic',cuffG:0x2a6ad0,acc:[['backpack',{}],['chestbox',{}]]},
 redbeard:{title:'Captain Redbeard',desc:'Pirate captain: big red beard, black eyepatch, black tricorn hat with a skull, long red coat with gold trim, white shirt, black trousers, tall black boots.',
  age:'adult',hs:1.04,wd:1.2,belly:.4,skin:0xe8b090,eyeC:0x2a3a5a,browC:0xa02a10,patch:1,bushy:1,hair:{s:'cap',c:0xa83018},hat:{s:'tricorn'},
  top:{c:0xb8201c,sl:'long',front:{c:0xf4f0e6,w:.34,edge:0xe0b040,edgeMk:'gold'},buttons:{n:3,cols:[.42],c:0xe0b040},cuffC:0xe0b040,coat:{len:.85,c:0xb8201c,trim:0xe0b040,gap:.45}},bot:{kind:'pants',c:0x1a1a1e},shoe:{kind:'boot',c:0x141010,shaft:.75,cuffC:0x2a2020},acc:[['beard',{c:0xb83018,big:1}],['eyepatch',{}],['belt',{c:0x2a1a12,buckle:0xe0b040}]]},
 gareth:{title:'Sir Gareth',desc:'Knight: shining steel armour with pauldrons, blue tabard with a gold emblem, open-face helmet with a red plume, steel gauntlets and sabatons, kind face.',
  age:'adult',hs:1.03,wd:1.15,skin:0xf0c8a8,eyeC:0x3a5a8a,browC:0x6a4a2a,hair:{s:'none',c:0x6a4a2a},hat:{s:'knight'},
  top:{c:0xc8ccd4,mk:'metal',sl:'long',cuffC:0xb0b4bc},bot:{kind:'pants',c:0x8a8e96,mk:'metal',belt:false},shoe:{kind:'boot',c:0xc8ccd4,mk:'metal',sole:0x6a6e76,shaft:.55},glove:0xc8ccd4,gloveMk:'metal',acc:[['pauldrons',{}],['tabard',{c:0x2046a8}],['armor',{}],['belt',{c:0x5a3a1a,buckle:0xd8b040}]]},
 val:{title:'Valeria Cruz',desc:'Businesswoman: Latina, long dark-brown hair, charcoal blazer over a white blouse, pencil skirt, gold earrings, red heels.',
  age:'adult',hs:1.0,skin:0xd8a070,eyeC:0x3a2414,browC:0x2a1810,lash:1,hair:{s:'long',c:0x3a2216},
  top:{c:0x3a3e48,sl:'long',front:{c:0xffffff,w:.36,y0:.55*.44},buttons:{n:2,cols:[.38],c:0x1a1a1a,y0:.08,y1:.2},collar:{c:0x2e3240}},bot:{kind:'skirt',c:0x3a3e48,len:.34*.8,legs:0xd8a070,flare:1.12},shoe:{kind:'heel',c:0xc8101e,sole:0x1a0a0a},acc:[['earrings',{}]]},
 lily:{title:'Lily',desc:'Little girl: dark skin, black pigtails with pink ties, pink T-shirt, blue denim dungarees with rolled cuffs, yellow sneakers.',
  age:'kid',hs:.92,skin:0x6a4028,eyeC:0x2a1a10,browC:0x141010,lash:1,eye:1.08,hair:{s:'pigtails',c:0x161010,tie:0xff5aa8,th:1.55},
  top:{c:0xff8ac0,sl:'short'},bot:{kind:'pants',c:0x4a7ac8,tx:'denim',cuff:0x5a8ad8,belt:false},shoe:{kind:'sneaker',c:0xffd21e,stripe:0xffffff},acc:[['straps',{c:0x4a7ac8,tx:'denim'}]]},
 grumble:{title:'Mr. Grumble',desc:'Grumpy old man: bald with white side hair, huge white walrus moustache, bushy white brows, white shirt with brown tweed waistcoat, grey trousers, brown shoes.',
  age:'adult',hs:.93,hunch:.16,skin:0xf2c0a8,eyeC:0x5a6a7a,browC:0xf4f4f4,browW:1.5,bushy:1,nose:1.4,jaw:1.0,hair:{s:'bald',c:0xf0f0f0},
  top:{c:0xf8f8f4,sl:'long',collar:{c:0xffffff}},bot:{kind:'pants',c:0x7a7e86},shoe:{kind:'shoe',c:0x5a3420},acc:[['vest',{c:0x8a6a48,gap:.3,buttons:1}],['moustache',{c:0xf4f4f4,s:1.35}],['tie',{c:0x3a5a3a}]]},
 jay:{title:'Jay',desc:'Sporty teen: tan skin, swoopy dark hair, red hoodie with kangaroo pocket, black joggers, white-and-blue sneakers, headphones round the neck.',
  age:'teen',skin:0xc8916a,eyeC:0x3a2414,browC:0x1a1210,hair:{s:'swoop',c:0x201410,th:1.5},
  top:{c:0xe0302a,sl:'long',hood:1,pocket:0xc82822,cuffC:0xc82822},bot:{kind:'pants',c:0x1e1e22,cuff:0x2a2a30,belt:false},shoe:{kind:'sneaker',c:0xffffff,stripe:0x2a6ad8},acc:[['headphones',{}]]},
 biscuit:{title:'Biscuit',desc:'Dog: golden-orange beagle-ish pup with cream muzzle and chest, brown floppy ears, red collar, white-tipped tail.',
  quad:1,c:0xe09a48,c2:0xfff0d8,c3:0x7a4420,belly:1,ears:'flop',collar:0xe02a2a,tailTip:0xffffff,tailL:.28,snout:1.05,eyeC:0x3a2010,s:1},
 mochi:{title:'Mochi',desc:'Cat: soft grey tabby with white muzzle and paws, pointy ears with pink insides, green eyes, long tail.',
  quad:1,c:0x9aa0a8,c2:0xffffff,c3:0x6a7078,belly:1,ears:'point',tailL:.42,tailW:.75,snout:.6,whisk:1,eyeC:0x7ad04a,catEye:1,s:.72,legS:.95,bodyL:1.05,headS:1.08,paw:0xffffff},
};
const CAST_NAMES=Object.keys(CAST);
