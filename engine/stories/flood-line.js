import * as THREE from './node_modules/three/build/three.module.js';
import {mergeGeometries} from './node_modules/three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from './node_modules/three/examples/jsm/environments/RoomEnvironment.js';
// ===== "real camera" core for one-world Shorts: one WebGL pass with MSAA, real depth of field, whip blur; ink outlines on merged models
const W=1080,H=1920,PI=Math.PI,QS=new URLSearchParams(location.search);
const words=await (await fetch('words.json')).json();await document.fonts.load('900 100px Mont');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=x=>x*x*(3-2*x),k=(t,a,b)=>ez(cl((t-a)/(b-a))),lerp=(a,b,x)=>a+(b-a)*x,fr=x=>x-Math.floor(x);
const pop=(t,a,d=.28)=>{const x=cl((t-a)/d);if(x<=0)return 0;const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,R=(a,b)=>a+(b-a)*rnd();
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:false,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(W,H,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.toneMapping=THREE.NoToneMapping;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(46,W/H,.15,900);
const pm=new THREE.PMREMGenerator(renderer),ENV=pm.fromScene(new RoomEnvironment(),.04).texture;
const hemi=new THREE.HemisphereLight(0xcfe6ff,0x7d8a4e,1.5);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffedc8,2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-26,right:26,top:30,bottom:-30,near:1,far:120});sun.shadow.bias=-.0008;sun.shadow.normalBias=.04;scene.add(sun,sun.target);
scene.fog=new THREE.Fog(0xbfdcf0,60,420);
const RT=new THREE.WebGLRenderTarget(W,H,{samples:+(QS.get('aa')??4),type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapNearestFilter,depthTexture:new THREE.DepthTexture(W,H,THREE.UnsignedIntType)});
const PU={tC:{value:RT.texture},tD:{value:RT.depthTexture},F:{value:6},K:{value:16},MX:{value:15},n:{value:.15},f:{value:900},whip:{value:new THREE.Vector2()},tint:{value:new THREE.Color(1,1,1)},zoom:{value:0},EI:{value:0},
  // look v2 (all tunable per shot): BLM bloom strength, BLT bloom threshold (linear luminance), BLN taps per ring (speed/quality), BLF bloom kept on in-focus pixels (faces stay crisp), GRN film grain, VIG vignette, WRM warm grade, EXP exposure, time (set PU.time.value=t every frame for moving grain)
  BLM:{value:.7},BLT:{value:.55},BLN:{value:4},BLF:{value:.15},GRN:{value:.035},VIG:{value:.2},WRM:{value:.09},EXP:{value:1.07},time:{value:0}};
const pscene=new THREE.Scene(),pcam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
pscene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:PU,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
varying vec2 v;uniform sampler2D tC,tD;uniform float F,K,MX,n,f,zoom,EI,BLM,BLT,BLN,BLF,GRN,VIG,WRM,EXP,time;uniform vec2 whip;uniform vec3 tint;
float D(vec2 p){float z=texture2D(tD,p).x*2.-1.;return 2.*n*f/(f+n-z*(f-n));}
float coc(float d){float e=abs(d-F)/d;e=max(0.,e-.10);return min(MX,e*K);}
vec3 brt(vec2 p,float lod){vec3 x=min(textureLod(tC,p,lod).rgb,vec3(1.6));float l=dot(x,vec3(.2,.7,.1));return x*smoothstep(BLT,BLT+.5,l);}
void main(){vec3 c=texture2D(tC,v).rgb;float d0=D(v),r=coc(d0);vec2 px=vec2(1./1080.,1./1920.);
 vec2 wv=whip+(v-.5)*zoom;float wl=length(wv);
 if(wl>.002){vec3 s=vec3(0.);for(int i=0;i<14;i++)s+=min(texture2D(tC,v+wv*(float(i)/13.-.5)).rgb,vec3(1.5));c=s/14.;}
 else if(r>.8){vec3 s=c;float w=1.;for(int i=1;i<=18;i++){float a=float(i)*2.39996,q=sqrt(float(i)/18.)*r;vec2 o=vec2(cos(a),sin(a))*q*px;float d=D(v+o),m=coc(d);float ww=(d>d0-.5||m>=q)?1.:0.;ww*=m>q*.6?1.:.15;vec3 x=min(texture2D(tC,v+o).rgb,vec3(1.6));s+=x*ww;w+=ww;}c=s/w;}
 if(EI>0.){vec2 q=px*2.;float g=max(max(abs(D(v+vec2(q.x,0.))-d0),abs(D(v-vec2(q.x,0.))-d0)),max(abs(D(v+vec2(0.,q.y))-d0),abs(D(v-vec2(0.,q.y))-d0)))/d0;
  float e=smoothstep(.035,.09,g)*EI*(1.-smoothstep(1.5,6.,r))*(1.-smoothstep(70.,260.,d0))*step(wl,.002);c=mix(c,vec3(.03,.022,.018),e);}
 // bloom: soft wide glow from bright areas, read from the RT's mip chain (smooth, no ghost copies, cheap): centre + two golden-angle rings; held back on in-focus pixels
 if(BLM>0.){vec3 b0=brt(v,4.),b1=vec3(0.),b2=vec3(0.);
  for(int i=0;i<16;i++){if(float(i)>=BLN)break;float a=float(i)*2.39996+.37;b1+=brt(v+vec2(cos(a),sin(a))*(28.+14.*fract(float(i)*.618))*px,3.);}
  for(int i=0;i<16;i++){if(float(i)>=BLN)break;float a=float(i)*2.39996+1.57;b2+=brt(v+vec2(cos(a),sin(a))*(80.+40.*fract(float(i)*.618))*px,5.);}
  vec3 b=(b0*.3+b1/BLN*.4+b2/BLN*.3)*vec3(1.04,1.,.92);c+=BLM*b*(1.-.8*smoothstep(.45,1.1,dot(c,vec3(.2,.7,.1))))*mix(BLF,1.,smoothstep(.6,5.,r));}
 c*=EXP;
 // warm grade: golden highlights, cleaner blue shadows
 {float L=dot(c,vec3(.2,.7,.1));c*=1.+WRM*mix(vec3(-.45,0.,.7),vec3(1.,.15,-.7),smoothstep(.03,.4,L))*(1.-.9*smoothstep(.5,.95,L));}
 c*=tint;c=mix(c,vec3(1.)-.15*exp(-(c-.85)/.15),step(.85,c));
 float L=dot(c,vec3(.2,.7,.1));c=mix(vec3(L),c,1.18);c=max(c,0.);
 c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c=mix(c,c*c*(3.-2.*c),.18);
 // vignette (soft, wide clear centre so faces are never darkened)
 {vec2 q=(v-.5)*vec2(1.6,1.15);c*=1.-VIG*smoothstep(.5,1.,length(q));}
 // film grain: animated, mostly in the midtones
 if(GRN>0.){vec2 g=gl_FragCoord.xy+fract(time*7.31)*vec2(311.7,173.3);float h=fract(sin(dot(g,vec2(12.9898,78.233)))*43758.5453)+fract(sin(dot(g,vec2(39.346,11.135)))*24634.6345)-1.;
  float y=dot(c,vec3(.3,.59,.11));c+=GRN*h*(.35+.65*(1.-abs(y*2.-1.)));}
 gl_FragColor=vec4(c,1.);}`})));
const G=(P,p=[0,0,0])=>{const g=new THREE.Group();g.position.set(...p);P&&P.add(g);return g;};
function add(P,geo,mat,p=[0,0,0]){const m=new THREE.Mesh(geo,mat);m.position.set(...p);m.castShadow=m.receiveShadow=true;P&&P.add(m);return m;}
function ctex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep);}t.anisotropy=8;return t;}
// materials: GL glossy paint / metal (reflects the room light), LM matte
const GL=(c,r=.28,m=.1,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMap:ENV,envMapIntensity:.75,...o}),LM=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o});
const INK=(th)=>{const m=new THREE.MeshBasicMaterial({color:0x140f0c,side:THREE.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${th.toFixed(4)};`).replace('void main() {','void main() {\n#ifndef USE_ENVMAP\n#endif\n');};return m;};
const INK1=INK(.022),INK2=INK(.035);
// model builder: many primitives -> one mesh per material + an ink hull
class Bld{constructor(){this.m=new Map();}
  a(geo,mat,p=[0,0,0],rot,sc){let g=geo.index?geo.toNonIndexed():geo.clone();for(const n of Object.keys(g.attributes))if(!['position','normal','uv'].includes(n))g.deleteAttribute(n);
    const M=new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot||[0,0,0]))),new THREE.Vector3(...(sc||[1,1,1])));g.applyMatrix4(M);if(!this.m.has(mat))this.m.set(mat,[]);this.m.get(mat).push(g);return this;}
  box(w,h,d,mat,p,rot){return this.a(new THREE.BoxGeometry(w,h,d),mat,p,rot);}
  cyl(rt,rb,h,mat,p,rot,seg=22,open){return this.a(new THREE.CylinderGeometry(rt,rb,h,seg,1,!!open),mat,p,rot);}
  sph(r,mat,p,sc){return this.a(new THREE.SphereGeometry(r,20,14),mat,p,null,sc);}
  tor(r,t,mat,p,rot){return this.a(new THREE.TorusGeometry(r,t,8,32),mat,p,rot);}
  lat(pts,mat,p,rot,seg=26){return this.a(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(...q)),seg),mat,p,rot);}
  geos(){return [...this.m].map(([mat,gs])=>[mergeGeometries(gs),mat]);}
  done(P,ink=INK1,noInk=[]){const g=G(P);for(const[geo,mat]of this.geos()){add(g,geo,mat);if(ink&&!noInk.includes(mat)){const o=new THREE.Mesh(geo,ink);g.add(o);}}return g;}}

// ===== 2D cut-out puppets (flat ink-outlined characters standing in the 3D world, redrawn every frame) =====
// pup(o) makes one (o = an OUTFIT preset or your own fields), pput(P,x,z,o) stands it in the world, prun(P,t,beats,o) animates + draws it.
// Beat extras (3rd item of a beat): eyes:'open'|'smug'|'happy'|'wide'|'angry'|'sad'|'closed'|'star'|'coin'|'heart', brow:'angry'|'sad'|'up', brows:n (raise),
//   mouth:0..1 (open), mouthS:'D'|'O'|'teeth'|'flat'|'wavy', smile:-1..1 (negative = frown), smirk, look:[dx,dy], turn:-1..1 (3/4 face),
//   sweat, tears, blush (0..1), walk:speed | run:speed with dir:-1|0|1 (0 = toward camera), sit:1 (+dir for side-on), crouch:px,
//   jump:1 (one hop starting at the beat, jdur seconds, jh metres), clap:1, wave:1, prop:'phone'|'cup'|'paper'|'glass'|'money'|'wrench'|'pitchfork'|'carrot'|'egg'|'bone'|'brush'|'shovel'|'spyglass'|'cutlass'|'map'|'rollpin'|'whisk'|'cake'|'clipboard'|'drink'|'ice'|'saw'|'probe'|'hammer'|'pointer', propHand:'R'|'L'
const PINK='#1a1210';let LW=1;const K=n=>n*LW;
const OUTFIT={
  forger:{coat:'#9a5a2e',shirt:'#f4efe4',tie:'#c62828',lapel:1,pocketSq:'#e8c14a',buttons:'#4a2a16',flaps:1,hairS:'side',hair:'#d9d4cc',glasses:1,glove:'#3a2a20',boot:'#4a2e1c',stitch:1},
  police:{coat:'#26375f',collar:'point',collarC:'#26375f',tie:'#11182a',chestPockets:1,badge:'#e8c14a',nameBar:1,belt:'#151515',pouch:1,patch:'#e8c14a',cap:'police',capC:'#1c2a4a',hairS:'short',hair:'#3a2a20',glove:'#111',boot:'#111',stitch:1},
  chef:{coat:'#f6f3ec',collar:'mandarin',dbl:'#f6f3ec',kerchief:'#d23b30',apron:'#ffffff',stains:1,cap:'chef',hairS:'short',hair:'#5a3a22',glove:'#ffffff',boot:'#2a2a2a',blushS:.7},
  doctor:{coat:'#f8f8f6',shirt:'#3fa7a0',labcoat:1,lapel:1,pens:1,tag:1,stetho:1,hairS:'short',hair:'#2a1a12',glove:'#ffffff',boot:'#3a3a44',flaps:1},
  scientist:{coat:'#f8f8f6',shirt:'#cfe3f4',tie:'#6b3fa0',labcoat:1,lapel:1,pens:1,goggles:1,hairS:'messy',hair:'#e07b39',glove:'#9fd08a',boot:'#3a3a44',flaps:1,glasses:0},
  worker:{coat:'#5b6b7a',vest:'#ff8a1e',collar:'point',collarC:'#5b6b7a',zip:1,belt:'#6b4423',pouch:1,cap:'hard',capC:'#ffc61a',hairS:'short',hair:'#3a2a20',glove:'#c99a4a',boot:'#8a5a2a',stubble:1},
  captain:{coat:'#1d2b4f',shirt:'#ffffff',tie:'#111',lapel:1,dbl:'#e8c14a',rings:'#e8c14a',cap:'captain',beard:'#e9e5dc',must:'#e9e5dc',hairS:'short',hair:'#e9e5dc',glove:'#ffffff',boot:'#111',stitch:1},
  farmer:{coat:'#c0392b',plaid:1,overalls:'#3d6fa8',collar:'point',collarC:'#c0392b',cap:'straw',hairS:'short',hair:'#8a5a2a',glove:'#c99a4a',boot:'#5a3a1e',freckles:1},
  woman:{coat:'#2f8f6a',blouse:'#fbf3e4',collar:'round',collarC:'#fbf3e4',skirt:1,beltThin:'#1f5a42',hairS:'long',hair:'#a4472b',lash:1,lips:'#c23a3a',glove:'#ffffff',boot:'#6a2a1a',buttons:'#fbf3e4',earring:'#e8c14a'},
  kid:{coat:'#2f7fd8',stripes:'#ffd23a',collar:'round',collarC:'#1d5aa8',shortSleeve:1,shorts:'#c8a878',cap:'ball',capC:'#e53935',hairS:'short',hair:'#6a3a1a',freckles:1,glove:'#ffffff',boot:'#d23b30',h:1.45,headS:1.12},
  soldier:{coat:'#5d6b3a',collar:'point',collarC:'#55623a',chestPockets:1,webbing:'#3f4a26',belt:'#3f4a26',pouch:1,patch:'#c9a33a',cap:'helmet',capC:'#56643a',hairS:'short',hair:'#3a2a20',glove:'#3a2e20',boot:'#2e2418',stitch:1,stubble:1},
  astronaut:{coat:'#eef0f2',panel:1,flagPatch:1,ring:1,zip:1,belt:'#9aa4ae',cap:'bubble',hairS:'short',hair:'#3a2a20',glove:'#c9d0d8',boot:'#e4e7ea',sole:'#7a838c',cuff:'#ff8a1e',stitch:1},
  businesswoman:{coat:'#2f3f5e',shirt:'#f5f1ea',lapel:1,buttons:'#c9a33a',pencil:'#2f3f5e',hairS:'bun',hair:'#3a2418',lash:1,lips:'#b8323a',earring:'#e8c14a',glove:'#ffffff',boot:'#1a1a1a',flaps:1},
  oldwoman:{coat:'#9c7bb5',knit:1,buttons:'#f1e6d0',blouse:'#fbf6ee',collar:'round',collarC:'#fbf6ee',skirt:1,skirtC:'#5e4f7a',hairS:'bun',hair:'#dcdad6',glasses:1,lash:1,lips:'#c0607a',glove:'#ffffff',boot:'#4a2e1c',browAlways:1},
  nurse:{coat:'#5fb3c9',shirt:'#3e8fa5',chestPockets:0,pens:1,tag:1,cap:'nurse',hairS:'bun',hair:'#6a3a1a',lash:1,glove:'#ffffff',boot:'#f4f4f4',stitch:1,watch:1},
  pilot:{coat:'#1f2a44',shirt:'#ffffff',tie:'#111',lapel:1,dbl:'#e8c14a',rings:'#e8c14a',wings:'#e8c14a',cap:'pilot',hairS:'short',hair:'#5a3a22',glove:'#ffffff',boot:'#111',stitch:1,must:'#5a3a22'},
  hoodie:{coat:'#7b5cd6',hood:1,strings:1,kangaroo:1,hairS:'spiky',hair:'#2a1a12',glove:'#ffffff',boot:'#e8e8e8',stitch:1},
  digger:{coat:'#2a9a98',collar:'point',collarC:'#23817f',shortSleeve:0,chestPockets:1,kerchief:'#e5533d',belt:'#6b4423',pouch:1,cap:'pith',capC:'#f3e3b8',must:'#c8642a',freckles:1,hairS:'short',hair:'#c8642a',glasses:1,glove:'#c99a4a',boot:'#6b4423',stitch:1},
  pirate:{coat:'#b3262e',shirt:'#f6ead2',lapel:1,buttons:'#e8c14a',rings:'#e8c14a',cuff:'#e8c14a',sash:'#2f7f8f',flaps:1,cap:'tricorn',capC:'#2b2430',eyepatch:1,beard:'#5a2e18',must:'#5a2e18',earring:'#e8c14a',hairS:'short',hair:'#5a2e18',glove:'#f1e6d0',boot:'#3a2418',stitch:1},
  deckhand:{coat:'#f6efe0',stripes:'#2f6fbf',sash:'#d8322a',cap:'bandana',capC:'#d8322a',shortSleeve:1,stubble:1,earring:'#e8c14a',glove:'#ffffff',boot:'#5a3a1e'},
  baker:{coat:'#4f86c6',stripes:'#f4f8ff',kerchief:'#e8394a',apron:'#fff8ec',wheat:1,stains:1,cap:'baker',capC:'#fff8ec',must:'#8a4a22',hairS:'short',hair:'#8a4a22',glove:'#ffffff',boot:'#6b4423',blushS:.7},
  mission:{coat:'#f4f6fb',collar:'point',collarC:'#f4f6fb',tie:'#1f3a66',shortSleeve:1,pens:1,tag:1,belt:'#2a2a2a',cap:'headset',capC:'#2a2c33',hairS:'side',hair:'#3a2a20',glasses:1,glove:'#ffffff',boot:'#2a2a2a'},   // flight controller: short sleeves, tie, pocket pens, headset
  groundcrew:{coat:'#ff7a1a',zip:1,collar:'point',collarC:'#e5651a',chestPockets:1,patch:'#2f6fbf',belt:'#2a2c33',pouch:1,cap:'hard',capC:'#f4f6fb',must:'#3a2a20',stubble:1,hairS:'short',hair:'#3a2a20',glove:'#c99a4a',boot:'#3a2a1a',stitch:1},   // orange coverall pad crew
  volcano:{coat:'#c9cfd6',foil:1,zip:1,collar:'mandarin',collarC:'#aeb5bd',belt:'#3a3d44',pouch:1,cap:'heathood',capC:'#c9cfd6',glove:'#e0a030',boot:'#3a3d44',stitch:1,hairS:'short',hair:'#3a2a20'},   // volcanologist: silver heat suit, hood with gold visor flipped up
  geologist:{coat:'#2f7fbf',plaid:1,vest:'#e8a030',chestPockets:1,belt:'#6b4423',pouch:1,cap:'hard',capC:'#e8322a',beard:'#8a4a22',must:'#8a4a22',hairS:'short',hair:'#8a4a22',glasses:1,glove:'#c99a4a',boot:'#6b4423',stitch:1},   // field geologist: plaid shirt, safety vest, red hard hat
  pastry:{coat:'#ff8fb8',collar:'mandarin',dbl:'#fff8ec',apron:'#7fd6c9',wheat:1,cap:'baker',capC:'#ffd24a',freckles:1,hairS:'messy',hair:'#c8642a',glove:'#ffffff',boot:'#8a4a3a',stitch:1},
  professor:{coat:'#7a5a3e',plaid:1,shirt:'#f6f1e6',lapel:1,bowtie:'#d8322a',buttons:'#3a2416',flaps:1,cap:'mortar',capC:'#1d1a22',tassel:'#ffc61a',hairS:'side',hair:'#e9e5dc',must:'#e9e5dc',glasses:1,glove:'#ffffff',boot:'#3a2416',stitch:1},   // science fair judge: tweed jacket, bow tie, mortarboard
  fairkid:{coat:'#2fb38a',collar:'round',collarC:'#f6f1e6',shortSleeve:1,shorts:'#2f4f7a',goggles:1,rosette:'#2f6fbf',hairS:'messy',hair:'#3a2418',freckles:1,glove:'#ffffff',boot:'#e8a030',h:1.5,headS:1.1},   // science fair kid: goggles up, prize rosette
  firefighter:{coat:'#c9a052',reflect:'#e8ff4a',zip:1,collar:'mandarin',collarC:'#b08a40',chestPockets:1,belt:'#2a2c33',pouch:1,cap:'fire',capC:'#d8261e',shield:'#1d1a22',stubble:1,hairS:'short',hair:'#3a2a20',glove:'#2a2c33',boot:'#1d1a22',stitch:1},   // turnout coat with reflective bands, red fire helmet with a front shield
  firechief:{coat:'#1f2a44',reflect:'#e8ff4a',collar:'point',collarC:'#1f2a44',badge:'#e8c14a',buttons:'#e8c14a',belt:'#151515',cap:'fire',capC:'#f4f4f4',shield:'#d8261e',must:'#e9e5dc',hairS:'short',hair:'#e9e5dc',glove:'#ffffff',boot:'#111',stitch:1},   // chief: navy coat, white helmet with red shield
};OUTFIT.suit=OUTFIT.forger;OUTFIT.grandma=OUTFIT.oldwoman;OUTFIT.astro=OUTFIT.astronaut;OUTFIT.sailor=OUTFIT.captain;OUTFIT.builder=OUTFIT.worker;
function ppat(x){if(x._pat)return x._pat;const c=document.createElement('canvas');c.width=c.height=48;const q=c.getContext('2d');q.strokeStyle='#000';q.lineWidth=1.4;
  for(let i=-48;i<96;i+=7){q.beginPath();q.moveTo(i,0);q.lineTo(i+48,48);q.stroke();}q.lineWidth=1;for(let i=0;i<90;i++){const a=(i*37)%48,b=(i*61)%48;q.fillRect(a,b,1.6,1.6);}
  return x._pat=x.createPattern(c,'repeat');}
function pup(o){o={...o};const W=720,H=1200,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const g=G(scene),HT=o.h||1.9,pl=add(g,new THREE.PlaneGeometry(HT*W/H,HT),new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.35,side:THREE.DoubleSide}),[0,HT/2,0]);pl.castShadow=false;
  const sh=add(g,new THREE.CircleGeometry(.36*HT/1.9,28),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.25,depthWrite:false}),[0,.015,0]);sh.rotation.x=-PI/2;sh.scale.set(1,.42,1);
  const P={o,g,pl,sh,c,x,tex,HT,W,H,pose:null,flip:1};return P;}
// hand targets in canvas px (600x1200, standing feet at y~1150, head centre 300,418)
const POSE={
  hips:{hL:[208,768],hR:[392,768],armK:.9},
  down:{hL:[205,880],hR:[395,880]},
  point:{hL:[196,790],hR:[612,540]},
  pointL:{hL:[-12,540],hR:[404,790]},
  wave:{hL:[196,790],hR:[475,300]},
  fist:{hL:[196,790],hR:[455,330]},
  think:{hL:[250,720],hR:[345,560],touch:1},
  shrug:{hL:[110,610],hR:[490,610]},
  present:{hL:[120,640],hR:[480,640]},
  hold:{hL:[200,705],hR:[400,705]},
  cross:{hL:[350,690],hR:[250,690]},
  face:{hL:[196,790],hR:[414,372],eR:[510,520],touch:1},
  cheer:{hL:[90,330],hR:[510,330]},
  chin:{hL:[196,790],hR:[330,535],touch:1},
  clap:{hL:[272,680],hR:[328,680],clap:1},
  knees:{hL:[232,890],hR:[368,890]},
  phone:{hL:[205,860],hR:[352,690],look:[.2,.7],prop:'phone'},
  show:{hL:[205,860],hR:[430,640]},
  salute:{hL:[205,860],hR:[410,352],eR:[505,478],touch:1},
  scared:{hL:[110,420],hR:[490,420],act:'scared',eyes:'wide',mouthS:'O',mouth:.8,brows:1,mark:'shock'},
  laugh:{hL:[215,870],hR:[330,800],act:'laugh',eyes:'happy',mouth:1,smile:1},
  facepalm:{hL:[205,860],hR:[404,392],eR:[500,500],touch:1,act:'facepalm',eyes:'closed',smile:-.5},
  shout:{hL:[170,850],hR:[430,850],act:'shout',eyes:'angry',mouth:1,smile:-.3,mark:'lines'},
  sneak:{hL:[250,700],hR:[330,690],act:'sneak',eyes:'open',look:[.7,0],mouthS:'flat',noSwing:1},
  faint:{hL:[150,700],hR:[450,700],act:'faint',eyes:'x',mouthS:'O',mouth:.4},
  fork:{hL:[205,860],hR:[478,720],prop:'pitchfork',noSwing:1},   // farmer stance: pitchfork planted upright beside him
  eureka:{hL:[208,768],hR:[530,350],prop:'bone',eyes:'star',mouth:.9,smile:1},   // found it! bone held high, star eyes
  spade:{hL:[205,860],hR:[478,720],prop:'shovel',noSwing:1},   // shovel planted upright beside the body
  lookout:{hL:[208,768],hR:[440,440],eR:[520,560],touch:1,prop:'spyglass',look:[.8,0],noSwing:1},   // spyglass to the eye
  cutlass:{hL:[208,768],hR:[520,420],prop:'cutlass',eyes:'angry',mouth:.8,smile:.4},   // sword held high
  mapread:{hL:[205,860],hR:[400,640],prop:'map',look:[.3,.7]},   // treasure map held out
  rollpin:{hL:[208,768],hR:[520,430],prop:'rollpin'},   // rolling pin raised
  whisk:{hL:[205,860],hR:[430,620],prop:'whisk'},
  cakeshow:{hL:[205,860],hR:[462,640],prop:'cake',eyes:'heart',mouth:.8,smile:1,noSwing:1},   // cake on a plate, in love with it
  checklist:{hL:[205,860],hR:[400,640],prop:'clipboard',look:[.3,.7]},   // reading the clipboard checklist
  liftoff:{hL:[110,330],hR:[490,330],eyes:'wide',mouthS:'O',mouth:.9,look:[0,-.8],brows:1},   // both arms up, staring up at the launch
  probe:{hL:[205,860],hR:[470,700],prop:'probe',look:[.6,.6],noSwing:1},   // heat probe pushed down into the lava, reading the dial
  rockhammer:{hL:[208,768],hR:[520,430],prop:'hammer',eyes:'angry',mouth:.6,smile:.3},   // rock hammer raised to split a sample
  hot:{hL:[205,860],hR:[430,430],eyes:'wide',mouthS:'teeth',mouth:.6,brows:1,sweat:1,look:[.4,0]},   // hand up, shielding the face from the heat
  lecture:{hL:[208,768],hR:[540,600],prop:'pointer',look:[.7,-.05],noSwing:1},   // pointer held out at the exhibit beside him
  lectureUp:{hL:[205,860],hR:[480,340],prop:'pointer',look:[.45,-.6],brows:1,noSwing:1},   // pointer up at something tall
  offer:{hL:[205,860],hR:[400,610]},   // hold a small thing (egg, carrot) out toward the viewer
  spray:{hL:[452,720],hR:[580,640],prop:'hose',look:[.8,.05],eyes:'angry',mouth:.5,smile:.2,noSwing:1},   // hose nozzle aimed ahead, other hand on the line
  axe:{hL:[208,768],hR:[520,400],prop:'axe',eyes:'angry',mouth:.6,smile:.3},   // fire axe raised
  bell:{hL:[205,860],hR:[470,300],eyes:'wide',mouthS:'O',mouth:.8,brows:1,look:[.5,-.6]},   // hand up yanking the alarm bell rope
};
let IKD=[],IKNK=0,IKWN=null;function ik(S,T,l1,l2,side){const L1=l1,L2=l2,d0=Math.hypot(T[0]-S[0],T[1]-S[1])||1;
  // normal two-bone solve; when both elbow choices score close, blend them (no sudden elbow flip)
  const kk=cl(d0/(.66*(l1+l2)),.74,1);l1*=kk;l2*=kk;let dx=T[0]-S[0],dy=T[1]-S[1],d=Math.hypot(dx,dy);const m=l1+l2-2;if(d>.85*m){const d2=.85*m+.15*m*Math.tanh((d-.85*m)/(.15*m));dx*=d2/d;dy*=d2/d;d=d2;}d=Math.max(d,Math.abs(l1-l2)+2);
  const a=Math.atan2(dy,dx),b=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),C=[1,-1].map(sg=>{const ex=S[0]+Math.cos(a+b*sg)*l1,ey=S[1]+Math.sin(a+b*sg)*l1;return[ex,ey,1.5*ey+side*(ex-S[0])];});   // elbow always down / out
  const sep=Math.hypot(C[0][0]-C[1][0],C[0][1]-C[1][1]),wq=ez(cl(.5+(C[0][2]-C[1][2])/(3*sep+60)));IKD=[+wq.toFixed(2),0,0];let E=[lerp(C[1][0],C[0][0],wq),lerp(C[1][1],C[0][1],wq)];
  // close targets (holding things in front): upper arm hangs down/out by the body, forearm comes toward camera (foreshortened) -> never a folded 'chicken wing'. Blended in, never switched.
  const wn=IKWN!=null?Math.max(IKWN,1-ez(cl((d0/(L1+L2)-.22)/.3))):(1-ez(cl((d0/(L1+L2)-.5)/.32)));   // IKNK: arm is in fast motion (gait, jump, pose change) -> plain IK only
  if(wn>0){let ux=side*.26*.7+(T[0]-S[0])/d0*.3,uy=.97*.7+(T[1]-S[1])/d0*.3;const ul=Math.hypot(ux,uy);ux/=ul;uy/=ul;const bq=ux*(S[0]-T[0])+uy*(S[1]-T[1]),cq=(S[0]-T[0])**2+(S[1]-T[1])**2-L2*L2,dq=bq*bq-cq,sl=cl(dq>=0?-bq+Math.sqrt(dq):L1,.55*L1,L1);
    const N=[S[0]+ux*sl,S[1]+uy*sl],fl=Math.hypot(T[0]-N[0],T[1]-N[1]);if(fl<58)N[0]+=side*(58-fl);const w2=wn*(1-ez(cl((fl/L2-.8)/.8)));IKD[1]=+wn.toFixed(2);IKD[2]=+w2.toFixed(2);
    E=[lerp(E[0],N[0],w2),lerp(E[1],N[1],w2)];if(w2>.5)return[E[0],E[1],T[0],T[1]];
    return[E[0],E[1],lerp(S[0]+dx,T[0],w2*2),lerp(S[1]+dy,T[1],w2*2)];}
  return [E[0],E[1],S[0]+dx,S[1]+dy];}
// leg IK: knee bends toward kd (x sign); straight when fully reached
function lik(S,T,l,kd){let dx=T[0]-S[0],dy=T[1]-S[1],d=Math.hypot(dx,dy);if(d>=2*l-.5)return[S[0]+dx/2,S[1]+dy/2,T[0],T[1]];   // fully reached: straight (sticks may stretch a hair)
  const a=Math.atan2(dy,dx),b=Math.acos(cl(d/(2*l),-1,1));const c1=[S[0]+Math.cos(a+b)*l,S[1]+Math.sin(a+b)*l],c2=[S[0]+Math.cos(a-b)*l,S[1]+Math.sin(a-b)*l];
  const kn=(c1[0]-c2[0])*kd>0?c1:c2;return[kn[0],kn[1],T[0],T[1]];}
function olf(x,f,w=9){x.fillStyle=f;x.fill();x.lineWidth=K(w);x.strokeStyle=PINK;x.lineJoin='round';x.stroke();}
function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath();}
function dash(x,pts,col='rgba(255,255,255,.55)',w=3){x.save();x.setLineDash([9,7]);x.lineWidth=w;x.strokeStyle=col;x.lineCap='butt';x.beginPath();x.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)x.lineTo(pts[i],pts[i+1]);x.stroke();x.restore();}
// one silhouette from several circles: thick ink first, then fill on top (no inner lines)
function blob(x,cs,f,w=9){x.fillStyle=PINK;for(const[a,b,r]of cs){x.beginPath();x.arc(a,b,r+K(w)/2,0,2*PI);x.fill();}x.fillStyle=f;for(const[a,b,r]of cs){x.beginPath();x.arc(a,b,r-K(w)/2,0,2*PI);x.fill();}}
const dk=(hex,f=.7)=>{let r,g2,b;if(hex[0]==='#'&&hex.length===4)hex='#'+hex[1]+hex[1]+hex[2]+hex[2]+hex[3]+hex[3];if(hex[0]==='#'){const n=parseInt(hex.slice(1),16);r=n>>16;g2=(n>>8)&255;b=n&255;}else[r,g2,b]=hex.match(/[\d.]+/g).map(Number);r*=f;g2*=f;b*=f;return `rgb(${r|0},${g2|0},${b|0})`;};
function pocket(x,X,Y,w,h,col,o){rr(x,X,Y,w,h,8);olf(x,col,5);dash(x,[X+7,Y+h-8,X+w-7,Y+h-8],o.stitchC||'rgba(255,255,255,.5)',2.5);
  x.beginPath();x.moveTo(X-3,Y);x.lineTo(X+w+3,Y);x.lineTo(X+w+3,Y+h*.32);x.quadraticCurveTo(X+w/2,Y+h*.46,X-3,Y+h*.32);x.closePath();olf(x,dk(col,.9),5);
  x.beginPath();x.arc(X+w/2,Y+h*.3,5,0,2*PI);olf(x,o.buttons||dk(col,.55),2.5);}
function boot(x,cx,cy,f,col,tilt,sole){x.save();x.translate(cx,cy);x.rotate(tilt);const e=f*30;
  x.beginPath();x.moveTo(-20,-24);x.lineTo(20,-24);x.lineTo(22+Math.max(0,e)*.2,14);x.quadraticCurveTo(32+Math.max(e,0),14,34+Math.max(e,0),38);x.lineTo(-34+Math.min(e,0),38);x.quadraticCurveTo(-32+Math.min(e,0),14,-22+Math.min(e,0)*.2,14);x.closePath();olf(x,col,7);
  x.save();x.clip();x.fillStyle='rgba(0,0,0,.16)';x.fillRect(f>=0?6:-40,-30,34,80);x.restore();
  rr(x,-38+Math.min(e,0),34,76+Math.abs(e),12,5);olf(x,sole||'#2a1a10',5);
  x.strokeStyle='#f1e6d0';x.lineWidth=3;x.lineCap='round';const lx=e*.25;for(let i=0;i<3;i++){const y0=-17+i*10;x.beginPath();x.moveTo(lx-9,y0);x.lineTo(lx+9,y0+8);x.moveTo(lx+9,y0);x.lineTo(lx-9,y0+8);x.stroke();}
  x.restore();}
function ptorso(x,tt,tb){x.beginPath();x.moveTo(232,tt);x.lineTo(368,tt);x.quadraticCurveTo(392,tt,394,tt+30);x.lineTo(410,tb-30);x.quadraticCurveTo(412,tb,384,tb);x.lineTo(216,tb);x.quadraticCurveTo(188,tb,190,tb-30);x.lineTo(206,tt+30);x.quadraticCurveTo(208,tt,232,tt);x.closePath();}
function pprop(P,x,name,hx,hy,ang,s){const o=P.o;x.save();x.translate(hx,hy);if(name!=='phone')x.scale(.72,.72);   // props stay small: about a head wide at most

  if(name==='phone'){x.rotate(-.12*s);rr(x,-20,-78,40,72,9);olf(x,'#23232b',6);rr(x,-14,-71,28,54,4);const g=x.createLinearGradient(0,-71,0,-17);g.addColorStop(0,'#8fe0ff');g.addColorStop(1,'#3b7bd8');x.fillStyle=g;x.fill();
    x.fillStyle='rgba(255,255,255,.6)';x.fillRect(-10,-64,14,4);x.fillRect(-10,-56,20,4);x.fillRect(-10,-48,10,4);}
  else if(name==='cup'){x.beginPath();x.moveTo(-24,-86);x.lineTo(24,-86);x.lineTo(18,-6);x.lineTo(-18,-6);x.closePath();olf(x,'#ffffff',6);
    x.beginPath();x.moveTo(-23,-58);x.lineTo(23,-58);x.lineTo(20,-30);x.lineTo(-20,-30);x.closePath();olf(x,'#b5793f',4);rr(x,-29,-98,58,14,6);olf(x,'#4a3428',5);
    x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=3;x.beginPath();x.moveTo(-6,-112);x.bezierCurveTo(-14,-122,4,-130,-4,-142);x.stroke();}
  else if(name==='paper'){x.rotate(-.18*s);x.beginPath();x.rect(-44,-118,88,112);olf(x,'#fbf8ef',5);x.fillStyle='rgba(30,30,60,.45)';for(let i=0;i<6;i++)x.fillRect(-34,-104+i*14,i===0?44:60-(i%3)*10,4);
    x.beginPath();x.moveTo(30,-118);x.lineTo(44,-118);x.lineTo(44,-104);x.closePath();x.fillStyle='#d9d2bf';x.fill();}
  else if(name==='glass'){x.rotate(ang);x.lineCap='round';x.lineWidth=K(22);x.strokeStyle=PINK;x.beginPath();x.moveTo(-6,0);x.lineTo(54,0);x.stroke();x.lineWidth=12;x.strokeStyle='#7a4a24';x.stroke();
    x.beginPath();x.arc(92,0,40,0,2*PI);x.fillStyle='rgba(190,230,255,.55)';x.fill();x.lineWidth=K(10);x.strokeStyle=PINK;x.stroke();x.lineWidth=5;x.strokeStyle='#c9a33a';x.stroke();
    x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=5;x.beginPath();x.arc(92,0,26,PI*1.1,PI*1.45);x.stroke();}
  else if(name==='drink'||name==='warm'){x.rotate(-.08*s);x.beginPath();x.moveTo(-30,-126);x.lineTo(30,-126);x.lineTo(24,-4);x.lineTo(-24,-4);x.closePath();x.fillStyle='rgba(200,240,255,.55)';x.fill();
    x.save();x.clip();x.fillStyle='#f2b84b';x.fillRect(-40,-92,80,92);if(name==='drink')for(const[a,b,r]of[[-10,-96,.3],[10,-84,-.2],[-4,-70,.1]]){x.save();x.translate(a,b);x.rotate(r);rr(x,-13,-13,26,26,5);x.fillStyle='rgba(235,250,255,.95)';x.fill();x.lineWidth=3;x.strokeStyle='rgba(90,160,200,.9)';x.stroke();x.restore();}x.restore();
    x.lineWidth=K(7);x.strokeStyle=PINK;x.beginPath();x.moveTo(-30,-126);x.lineTo(-24,-4);x.lineTo(24,-4);x.lineTo(30,-126);x.stroke();x.fillStyle='rgba(255,255,255,.85)';x.fillRect(-22,-116,5,70);for(const[a,b]of[[18,-40],[-14,-24],[22,-70]]){x.beginPath();x.arc(a,b,3.5,0,2*PI);x.fill();}}
  else if(name==='ice'){x.rotate(-.05*s);x.lineCap='round';x.lineWidth=K(7)+5;x.strokeStyle='#3a3f48';for(const d of[-1,1]){x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(d*70,-10,d*62,-60);x.stroke();}
    rr(x,-74,-150,148,104,12);olf(x,'#cdeffc',7);x.save();x.clip();x.fillStyle='rgba(120,200,240,.45)';x.beginPath();x.moveTo(-74,-46);x.lineTo(74,-150);x.lineTo(74,-46);x.fill();x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=7;x.beginPath();x.moveTo(-58,-134);x.lineTo(-20,-134);x.moveTo(-58,-134);x.lineTo(-58,-100);x.stroke();x.restore();}
  else if(name==='saw'){x.rotate(ang*.3+.25*s);rr(x,-60,-34,120,24,8);olf(x,'#b5793f',6);x.beginPath();x.moveTo(-14,-10);x.lineTo(14,-10);x.lineTo(10,330);x.lineTo(-10,330);x.closePath();olf(x,'#c9d2da',5);
    x.fillStyle='#8f979f';for(let i=0;i<14;i++){x.beginPath();x.moveTo(10,10+i*22);x.lineTo(24,20+i*22);x.lineTo(10,30+i*22);x.fill();}}
  else if(name==='money'){for(const[r,dx]of[[-.35,-14],[0,0],[.35,14]]){x.save();x.translate(dx,-30);x.rotate(r);x.beginPath();x.rect(-22,-60,44,74);olf(x,'#7cc46a',5);
    x.strokeStyle='#3f7d34';x.lineWidth=2.5;x.strokeRect(-15,-53,30,60);x.beginPath();x.arc(0,-23,9,0,2*PI);x.fillStyle='#3f7d34';x.fill();x.restore();}}
  else if(name==='pitchfork'){x.rotate(-.04*s);x.lineCap='round';x.lineWidth=K(13)+12;x.strokeStyle=PINK;x.beginPath();x.moveTo(0,420);x.lineTo(0,-300);x.stroke();x.lineWidth=12;x.strokeStyle='#b5793f';x.stroke();
    x.strokeStyle='rgba(90,50,20,.45)';x.lineWidth=3;for(let i=-280;i<400;i+=46){x.beginPath();x.moveTo(-3,i);x.lineTo(2,i+22);x.stroke();}
    rr(x,-36,-322,72,22,8);olf(x,'#8f979f',6);for(const dx of[-28,0,28]){x.beginPath();x.moveTo(dx-5,-316);x.lineTo(dx-4,-420);x.quadraticCurveTo(dx,-436,dx+4,-420);x.lineTo(dx+5,-316);x.closePath();olf(x,'#aab3bd',5);}
    x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=3;x.beginPath();x.moveTo(-30,-330);x.lineTo(-30,-400);x.stroke();}
  else if(name==='carrot'){x.rotate(ang-PI/2+.5*s);x.beginPath();x.moveTo(-17,-10);x.quadraticCurveTo(-12,-80,0,-120);x.quadraticCurveTo(12,-80,17,-10);x.closePath();olf(x,'#f2801e',6);
    x.strokeStyle='rgba(120,50,10,.6)';x.lineWidth=3;for(const v of[-40,-62,-84]){x.beginPath();x.moveTo(-9,v);x.lineTo(3,v+4);x.stroke();}
    for(const[a,l]of[[-.5,48],[0,60],[.5,48]]){x.save();x.translate(0,8);x.rotate(a);x.beginPath();x.ellipse(0,l/2,10,l/2,0,0,2*PI);olf(x,'#58a83a',5);x.restore();}}
  else if(name==='egg'){x.translate(Math.cos(ang)*50,Math.sin(ang)*50);x.beginPath();x.ellipse(0,-34,24,31,0,0,2*PI);olf(x,o.eggC||'#fbf3e4',6);x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.ellipse(-8,-46,6,10,-.3,0,2*PI);x.fill();
    x.fillStyle='rgba(150,110,60,.35)';for(const[a,b]of[[8,-24],[12,-40],[2,-14]]){x.beginPath();x.arc(a,b,2.5,0,7);x.fill();}}
  else if(name==='bone'){x.rotate(.35*s);x.translate(0,-62);for(const[c,w]of[[PINK,K(12)],[ '#f6ead0',0]]){x.fillStyle=c;x.strokeStyle=c;x.lineCap='round';x.lineWidth=26+w;x.beginPath();x.moveTo(0,40);x.lineTo(0,-110);x.stroke();for(const[a,b]of[[-17,-122],[17,-122],[-17,52],[17,52]]){x.beginPath();x.arc(a,b,21+w/2,0,2*PI);x.fill();}}
    x.strokeStyle='rgba(140,100,50,.5)';x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(7,-96);x.lineTo(7,-40);x.moveTo(-6,-20);x.lineTo(-6,10);x.stroke();}
  else if(name==='brush'){x.rotate(ang+PI/2+.3*s);x.lineCap='round';x.lineWidth=K(12)+16;x.strokeStyle=PINK;x.beginPath();x.moveTo(0,34);x.lineTo(0,-70);x.stroke();x.lineWidth=16;x.strokeStyle='#c8642a';x.stroke();rr(x,-26,-92,52,28,5);olf(x,'#aab3bd',6);x.beginPath();x.moveTo(-26,-92);x.quadraticCurveTo(-36,-130,-24,-150);x.lineTo(24,-150);x.quadraticCurveTo(36,-130,26,-92);x.closePath();olf(x,'#e8c98a',6);x.strokeStyle='rgba(110,70,30,.6)';x.lineWidth=3;for(const k of[-14,-2,10]){x.beginPath();x.moveTo(k,-98);x.lineTo(k*1.2,-142);x.stroke();}}
  else if(name==='shovel'){x.rotate(-.04*s);x.lineCap='round';x.lineWidth=K(13)+14;x.strokeStyle=PINK;x.beginPath();x.moveTo(0,400);x.lineTo(0,-150);x.stroke();x.lineWidth=14;x.strokeStyle='#b5793f';x.stroke();rr(x,-38,-190,76,50,18);x.lineWidth=K(8)+14;x.strokeStyle=PINK;x.stroke();x.lineWidth=14;x.strokeStyle='#d8322a';x.stroke();
    x.beginPath();x.moveTo(-50,390);x.lineTo(50,390);x.lineTo(50,480);x.quadraticCurveTo(44,540,0,566);x.quadraticCurveTo(-44,540,-50,480);x.closePath();olf(x,'#aab3bd',8);x.beginPath();x.moveTo(0,400);x.lineTo(0,500);x.lineWidth=5;x.strokeStyle='rgba(40,45,55,.5)';x.stroke();x.fillStyle='rgba(255,255,255,.55)';x.fillRect(-36,402,9,70);}
  else if(name==='spyglass'){x.rotate(-.1*s);x.scale(s,1);x.translate(10,-14);for(const[a,w,h,c]of[[-92,34,40,'#4a2e1c'],[-58,60,32,'#d9a53a'],[2,64,44,'#4a2e1c'],[66,64,56,'#d9a53a']]){rr(x,a,-h/2,w,h,5);olf(x,c,6);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(a+6,-h/2+6,w-12,5);}rr(x,122,-34,18,68,6);olf(x,'#f2cf6a',6);x.beginPath();x.ellipse(140,0,9,28,0,0,2*PI);olf(x,'#9fdcff',5);}
  else if(name==='cutlass'){x.rotate(.25*s);x.scale(s,1);x.beginPath();x.moveTo(-13,-34);x.bezierCurveTo(-20,-120,-6,-200,52,-262);x.bezierCurveTo(44,-180,30,-110,15,-34);x.closePath();olf(x,'#dfe6ee',7);x.strokeStyle='rgba(80,95,115,.55)';x.lineWidth=4;x.beginPath();x.moveTo(-3,-44);x.bezierCurveTo(-6,-120,6,-180,34,-226);x.stroke();rr(x,-11,-30,22,64,8);olf(x,'#5a2e18',6);x.beginPath();x.arc(6,4,36,-PI*.45,PI*.45);x.lineWidth=K(8)+8;x.strokeStyle=PINK;x.stroke();x.lineWidth=8;x.strokeStyle='#e8c14a';x.stroke();rr(x,-40,-42,80,16,8);olf(x,'#e8c14a',6);x.beginPath();x.arc(0,40,13,0,2*PI);olf(x,'#e8c14a',5);}
  else if(name==='map'){x.rotate(-.08*s);x.beginPath();x.moveTo(-80,-140);x.quadraticCurveTo(0,-152,80,-140);x.lineTo(84,0);x.quadraticCurveTo(0,-10,-84,0);x.closePath();olf(x,'#efd9a0',7);x.beginPath();x.moveTo(-50,-50);x.bezierCurveTo(-64,-110,0,-128,40,-110);x.bezierCurveTo(76,-80,50,-24,0,-26);x.bezierCurveTo(-30,-22,-46,-30,-50,-50);x.closePath();olf(x,'#9cc46e',4);x.setLineDash([9,7]);x.lineWidth=4;x.strokeStyle='#6b3a1a';x.beginPath();x.moveTo(-36,-56);x.bezierCurveTo(-20,-96,0,-40,24,-74);x.stroke();x.setLineDash([]);x.lineWidth=8;x.strokeStyle='#d8241b';x.beginPath();x.moveTo(16,-88);x.lineTo(38,-64);x.moveTo(38,-88);x.lineTo(16,-64);x.stroke();for(const yy of[-146,-2]){rr(x,-92,yy-9,184,18,9);olf(x,'#d9bb78',6);}}
  else if(name==='rollpin'){x.rotate(.3*s);for(const y of[-34,-250]){rr(x,-12,y,24,62,11);olf(x,'#e8394a',6);}rr(x,-34,-212,68,186,16);olf(x,'#dca05c',7);x.strokeStyle='rgba(110,60,25,.45)';x.lineWidth=4;for(const[a,b]of[[-14,-180],[4,-120],[16,-190]]){x.beginPath();x.moveTo(a,b);x.lineTo(a+3,b+70);x.stroke();}x.fillStyle='rgba(255,255,255,.75)';for(const[a,b,r]of[[-12,-60,11],[14,-90,7],[10,-196,9]]){x.beginPath();x.arc(a,b,r,0,7);x.fill();}}
  else if(name==='whisk'){x.rotate(.25*s);for(const w of[46,24,3]){x.beginPath();x.ellipse(0,-112,w,68,0,0,2*PI);x.lineWidth=K(8)+5;x.strokeStyle=PINK;x.stroke();x.lineWidth=5;x.strokeStyle='#dfe6ee';x.stroke();}blob(x,[[-14,-158,24],[16,-166,26],[2,-182,18]],'#fff2dc',6);rr(x,-13,-56,26,92,11);olf(x,'#8a5a2b',6);}
  else if(name==='cake'){x.translate(0,-30);x.beginPath();x.ellipse(0,6,96,18,0,0,2*PI);olf(x,'#eaf4ff',6);rr(x,-74,-76,148,82,14);olf(x,'#f2c98a',7);x.fillStyle='#e8394a';x.fillRect(-70,-34,140,10);x.beginPath();x.moveTo(-78,-70);x.quadraticCurveTo(-78,-104,-40,-104);x.lineTo(40,-104);x.quadraticCurveTo(78,-104,78,-70);for(let i=0;i<5;i++){const a=78-i*31.2;x.quadraticCurveTo(a-2,-40+(i%2)*-14,a-15.6,-42+(i%2)*-14);x.quadraticCurveTo(a-29,-40,a-31.2,-66);}x.closePath();olf(x,'#ff8fb8',7);for(const a of[-46,0,46]){x.beginPath();x.arc(a,-114,20,0,2*PI);olf(x,'#fff8ec',5);x.beginPath();x.arc(a,-132,14,0,2*PI);olf(x,'#e8162c',5);x.fillStyle='#fff';x.beginPath();x.arc(a-4,-137,4,0,7);x.fill();}}
  else if(name==='clipboard'){x.rotate(-.12*s);rr(x,-62,-176,124,168,10);olf(x,'#b5793f',6);x.beginPath();x.rect(-50,-158,100,140);olf(x,'#fbf8ef',4);rr(x,-26,-190,52,26,6);olf(x,'#aab3bd',5);
    for(let i=0;i<5;i++){const y=-130+i*24;rr(x,-42,y-8,16,16,3);olf(x,'#ffffff',3);if(i<4){x.strokeStyle='#2f9e44';x.lineWidth=5;x.beginPath();x.moveTo(-40,y);x.lineTo(-34,y+6);x.lineTo(-22,y-10);x.stroke();}x.fillStyle='rgba(30,30,60,.45)';x.fillRect(-16,y-3,52-(i%2)*14,5);}}
  else if(name==='probe'){x.rotate(-.6*s);x.lineCap='round';x.lineWidth=K(12)+12;x.strokeStyle=PINK;x.beginPath();x.moveTo(0,30);x.lineTo(0,430);x.stroke();x.lineWidth=12;x.strokeStyle='#c9d2da';x.stroke();x.lineWidth=12;x.strokeStyle='#ff6a1a';x.beginPath();x.moveTo(0,395);x.lineTo(0,430);x.stroke();
    rr(x,-17,-40,34,80,12);olf(x,'#2a2c33',6);x.beginPath();x.arc(0,-78,40,0,2*PI);olf(x,'#ffc61a',7);x.beginPath();x.arc(0,-78,29,0,2*PI);olf(x,'#fffdf6',4);x.strokeStyle='#2a2c33';x.lineWidth=3;for(let i=0;i<9;i++){const a=PI*.8+i*PI*1.4/8;x.beginPath();x.moveTo(Math.cos(a)*22,-78+Math.sin(a)*22);x.lineTo(Math.cos(a)*27,-78+Math.sin(a)*27);x.stroke();}
    x.strokeStyle='#e8162c';x.lineWidth=4;x.beginPath();x.moveTo(0,-78);x.lineTo(19,-92);x.stroke();x.beginPath();x.arc(0,-78,4,0,2*PI);x.fillStyle='#2a2c33';x.fill();}
  else if(name==='hammer'){x.rotate(.3*s);x.lineCap='round';x.lineWidth=K(12)+18;x.strokeStyle=PINK;x.beginPath();x.moveTo(0,40);x.lineTo(0,-170);x.stroke();x.lineWidth=18;x.strokeStyle='#b5793f';x.stroke();x.strokeStyle='rgba(90,50,20,.45)';x.lineWidth=3;x.beginPath();x.moveTo(-3,-150);x.lineTo(-3,-40);x.stroke();
    x.beginPath();x.moveTo(-44,-212);x.lineTo(34,-212);x.lineTo(96,-196);x.lineTo(34,-174);x.lineTo(-44,-174);x.closePath();olf(x,'#8a949e',7);rr(x,-58,-218,22,50,5);olf(x,'#6b747e',6);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(-36,-208,60,6);rr(x,-12,-60,24,70,8);olf(x,'#2f6fbf',5);}
  else if(name==='pointer'){x.rotate(ang);x.lineCap='round';x.lineWidth=K(10)+10;x.strokeStyle=PINK;x.beginPath();x.moveTo(-10,0);x.lineTo(430,0);x.stroke();x.lineWidth=10;x.strokeStyle='#b5793f';x.beginPath();x.moveTo(-10,0);x.lineTo(200,0);x.stroke();x.lineWidth=7;x.strokeStyle='#c9d2da';x.beginPath();x.moveTo(200,0);x.lineTo(430,0);x.stroke();
    x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=2.5;x.beginPath();x.moveTo(210,-2);x.lineTo(420,-2);x.stroke();for(const q of[200,320]){x.beginPath();x.rect(q-5,-7,10,14);olf(x,'#8f979f',3);}x.beginPath();x.arc(440,0,13,0,2*PI);olf(x,'#e8322a',5);x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.arc(436,-4,4,0,7);x.fill();}   // telescopic pointer, red tip
  else if(name==='hose'){x.lineCap='round';const hp=()=>{x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-60,120,-10,260,-90,420);};x.lineWidth=K(10)+26;x.strokeStyle=PINK;hp();x.stroke();x.lineWidth=26;x.strokeStyle='#e8d9b0';hp();x.stroke();x.strokeStyle='rgba(120,90,40,.35)';x.lineWidth=3;x.setLineDash([10,12]);hp();x.stroke();x.setLineDash([]);
    x.rotate(ang);rr(x,-16,-20,64,40,10);olf(x,'#d9a53a',6);x.beginPath();x.moveTo(46,-17);x.lineTo(118,-10);x.lineTo(118,10);x.lineTo(46,17);x.closePath();olf(x,'#e0b04a',6);rr(x,112,-14,22,28,5);olf(x,'#2a2c33',5);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(-6,-12,44,6);rr(x,6,14,26,30,6);olf(x,'#d8261e',5);
    x.lineWidth=K(5)+14;for(const[c,w]of[[PINK,K(5)+14],['#9fdcff',14]]){x.strokeStyle=c;x.lineWidth=w;for(const a of[-.18,0,.18]){x.beginPath();x.moveTo(140,0);x.lineTo(140+Math.cos(a)*120,Math.sin(a)*120);x.stroke();}}x.fillStyle='#d8f2ff';for(let i=0;i<7;i++){x.beginPath();x.arc(170+i*14,((i*37)%40)-20,4+i%3*2,0,7);x.fill();}}
  else if(name==='axe'){x.rotate(.3*s);x.lineCap='round';x.lineWidth=K(12)+18;x.strokeStyle=PINK;x.beginPath();x.moveTo(0,50);x.lineTo(0,-230);x.stroke();x.lineWidth=18;x.strokeStyle='#d9a05a';x.stroke();x.strokeStyle='rgba(110,60,20,.45)';x.lineWidth=3;for(let i=-220;i<40;i+=40){x.beginPath();x.moveTo(-4,i);x.lineTo(3,i+18);x.stroke();}
    x.beginPath();x.moveTo(-10,-246);x.lineTo(70,-262);x.quadraticCurveTo(96,-226,74,-178);x.lineTo(-10,-206);x.closePath();olf(x,'#d8261e',7);x.beginPath();x.moveTo(60,-258);x.quadraticCurveTo(84,-226,66,-182);x.lineTo(78,-180);x.quadraticCurveTo(98,-226,74,-262);x.closePath();olf(x,'#dfe6ee',4);
    x.beginPath();x.moveTo(-10,-244);x.lineTo(-82,-226);x.lineTo(-10,-210);x.closePath();olf(x,'#8a949e',6);rr(x,-14,-252,28,52,6);olf(x,'#2a2c33',5);}
  else if(name==='wrench'){x.rotate(ang-PI/2);x.lineCap='round';x.lineWidth=K(26);x.strokeStyle=PINK;x.beginPath();x.moveTo(0,10);x.lineTo(0,-80);x.stroke();x.lineWidth=14;x.strokeStyle='#aab3bd';x.stroke();
    x.beginPath();x.arc(0,-94,24,PI*.62,PI*2.38);x.lineTo(9,-104);x.lineTo(9,-122);x.lineTo(-9,-122);x.lineTo(-9,-104);x.closePath();olf(x,'#aab3bd',7);}
  x.restore();}
function pdraw(P,p){const {x,W,H,o}=P;x.clearRect(0,0,W,H);x.save();x.lineCap='round';x.lineJoin='round';
  const FOOT=34,OX=60;x.translate(OX,FOOT);const sq=p.sq||0;x.translate(300,1170);x.rotate(p.lean||0);x.scale(1+sq*.5,1-sq);x.translate(-300,-1170);
  const gt=p._g,sit=cl(p.sit||0),dir=p.dir||0,UY=(p.crouch||0)+sit*26+(p.bob||0),tt=545,tb=900,coat=o.coat||'#777';
  const hs=o.headS||1,pw=p.profile!=null?1:(p._pw||0),prof0=p.profile!=null?p.profile:(pw>0?p._pd:0),turn=cl(p.turn??(prof0*.8*pw),-1,1);
  const torsoRef=()=>ptorso(x,tt,tb);
  const prof=prof0;   // side-on: -1|1 (pw = how far turned, 0..1, so turning is never a snap)
  // ---- arm: IK (elbow down/out), kept clear of head + hat unless a deliberate touch (then only the hand touches)
  const hcy=555+UY-137*hs,hrx=136*hs,hry=136*.93*hs,hatT=({fire:125,chef:240,police:80,captain:95,hard:115,mortar:200,headset:30,heathood:70,straw:95,pith:110,tricorn:105,baker:105,ball:85,beret:60}[o.cap]||(o.hairS==='spiky'?55:22))*hs,hatW=({fire:1.5,straw:1.62,pith:1.4,tricorn:1.5,captain:1.2,hard:1.24,mortar:1.35,heathood:1.3}[o.cap]||1);
  const inHeadV=(X,Y,m)=>{const up=Y<hcy,dx=(X-300)/(hrx*(up&&Y<hcy-50*hs?hatW:1)+m),dy=(Y-hcy)/((up?hry+hatT:hry)+m);return dx*dx+dy*dy;},inHead=(X,Y,m)=>inHeadV(X,Y,m)<1;
  const pen=(S,E,H,m,skip)=>{let q=9;for(let i=0;i<=12;i++){const u=i/12;q=Math.min(q,inHeadV(lerp(S[0],E[0],u),lerp(S[1],E[1],u),m));}const L=Math.hypot(H[0]-E[0],H[1]-E[1])||1,n=Math.max(0,1-skip/L);for(let i=0;i<=12;i++){const u=i/12*n;q=Math.min(q,inHeadV(lerp(E[0],H[0],u),lerp(E[1],H[1],u),m));}return q;};
  const hits=(S,E,H,m,skip)=>{for(let i=0;i<=12;i++){const u=i/12;if(inHead(lerp(S[0],E[0],u),lerp(S[1],E[1],u),m))return true;}const L=Math.hypot(H[0]-E[0],H[1]-E[1])||1,n=Math.max(0,1-skip/L);for(let i=0;i<=12;i++){const u=i/12*n;if(inHead(lerp(E[0],H[0],u),lerp(E[1],H[1],u),m))return true;}return false;};
  const solveArm=(S,T,s2)=>{const ak=p.armK||1,l1=130*ak,l2=125*ak;let r=ik(S,T,l1,l2,s2);
    if(!p.touch){if(hits(S,r,[r[2],r[3]],20,0)){const a0=Math.atan2(T[1]-S[1],T[0]-S[0]),d0=Math.hypot(T[0]-S[0],T[1]-S[1]);let best=null;
        const out=-(S[0]<300?-1:1)*(Math.sign(Math.sin(a0))||1);   // always swing the hand outward, away from the head (no side flips)
        for(const sg of[out,-out])for(let k=1;k<=24&&!best;k++){const a=a0+sg*k*.06,T2=[S[0]+Math.cos(a)*d0,S[1]+Math.sin(a)*d0],r2=ik(S,T2,l1,l2,s2);if(!hits(S,r2,[r2[2],r2[3]],20,0)){best=r2;break;}}
        if(best)r=best;}}
    else{const q1=pen(S,r,[r[2],r[3]],8,46),wf=ez(cl((1.25-q1)/.35));if(wf>0){const r2=ik(S,T,l1,l2,-s2);if(pen(S,r2,[r2[2],r2[3]],8,46)>q1)r=[lerp(r[0],r2[0],wf),lerp(r[1],r2[1],wf),r[2],r[3]];}}   // touch: elbow swings to the other side as the arm nears the head (blended, never a flip)
    return r;};
  IKNK=cl(p._nk||0);
  const drawArm=(s2,key,S,dark)=>{IKWN=p._wn?p._wn[key]:null;let T=[p[key][0],p[key][1]+UY];
    if(!p.touch){const cx=300,cy=hcy,rx=136*hs+44,ry=136*.93*hs+44,nx=(T[0]-cx)/rx,ny=(T[1]-cy)/ry,dd=Math.hypot(nx,ny);const wy=1-ez(cl((T[1]-(cy+ry*.55))/(ry*.45)));if(dd<1&&wy>0){const r2=lerp(dd,1,wy)/(dd||1);T=[cx+nx*r2*rx,cy+ny*r2*ry];}}   // hands never inside the head (pushed out smoothly, fading out below the chin)
    if(!p.touch&&T[1]<S[1]){const dx=T[0]-S[0],dy=T[1]-S[1],dl=Math.hypot(dx,dy)||1,rch=.95*255*(p.armK||1),u=ez(cl((S[1]-T[1])/160));if(dl<rch)T=[lerp(T[0],S[0]+dx/dl*rch,u),lerp(T[1],S[1]+dy/dl*rch,u)];}   // raised arms reach out: long, gently bent
    const eh=p['e'+key.slice(1)];let[exx,eyy,hx2,hy2]=eh&&pw<.5?[eh[0],eh[1]+UY,T[0],T[1]]:solveArm(S,T,s2);
    const sa=p._sa&&p._sa[key];P['dbg'+key]=[T[0]|0,T[1]|0,exx|0,eyy|0,hx2|0,hy2|0,sa?+sa.w.toFixed(2):-1,pw,+dark];if(sa&&sa.w>0){// side-view swing (forward kinematics), blended with the pose by joint angle so nothing snaps
      const dd=p._pd||1,an=(vx,vy)=>{const q=Math.atan2(vx*dd,vy);return q<-PI*.8?q+2*PI:q;},la=(a0,b0,u)=>a0+(b0-a0)*u,ak=p.armK||1;
      const U=sa.u,F=sa.f,q1=130*ak,q2=125*ak,ex1=S[0]+dd*Math.sin(U)*q1,ey1=S[1]+Math.cos(U)*q1,hx1=ex1+dd*Math.sin(F)*q2,hy1=ey1+Math.cos(F)*q2;
      // blend joint positions (not angles): a blend can never flip the arm to the other side
      exx=lerp(exx,ex1,sa.w);eyy=lerp(eyy,ey1,sa.w);hx2=lerp(hx2,hx1,sa.w);hy2=lerp(hy2,hy1,sa.w);}
    {const st=P._es||(P._es={}),tt=P._t??0;let q=st[key];if(q&&tt===q.t)q=q.pv;else if(q)q={t:q.t,x:q.x,y:q.y};   // elbow follows its target over ~2 frames (shoulder-relative): IK branch blends can't snap
      let vx=exx-S[0],vy=eyy-S[1];if(q&&tt>q.t&&tt-q.t<.1){const k=1-Math.exp(-(tt-q.t)/.05);vx=lerp(q.x,vx,k);vy=lerp(q.y,vy,k);}st[key]={t:tt,x:vx,y:vy,pv:q};exx=S[0]+vx;eyy=S[1]+vy;}
    const ang=Math.atan2(hy2-eyy,hx2-exx),cuL=24,cx2=hx2-Math.cos(ang)*cuL,cy2=hy2-Math.sin(ang)*cuL;
    const dn=+dark||0;dark=dn>=.5;const sleeve=dn?dk(sleeve0,1-.28*dn):sleeve0,glove=dn?dk(gloveC,1-.28*dn):gloveC;
    // tapered sleeve: wide at the shoulder, narrow at the wrist; one ink silhouette, then colour, underside shadow, top rim, elbow folds, cuff band
    const E=[exx,eyy],Hd=[hx2,hy2],nrm=(A,B)=>{const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1;let nx=-dy/l,ny=dx/l;if(ny<0){nx=-nx;ny=-ny;}return[nx,ny,dx/l,dy/l];};
    const seg=(A,B,wa,wb,f0=-1,f1=1)=>{const[nx,ny]=nrm(A,B);x.beginPath();x.moveTo(A[0]+nx*wa*f0,A[1]+ny*wa*f0);x.lineTo(B[0]+nx*wb*f0,B[1]+ny*wb*f0);x.lineTo(B[0]+nx*wb*f1,B[1]+ny*wb*f1);x.lineTo(A[0]+nx*wa*f1,A[1]+ny*wa*f1);x.closePath();};
    const dot=(P2,r)=>{x.beginPath();x.arc(P2[0],P2[1],r,0,2*PI);};
    const ss=o.shortSleeve,wS=18,wE=ss?10:14.5,wW=ss?9:12.5,skin=o.skin||'#fff',sh2=dark?.22:.16;
    const parts=ss?[[()=>seg(E,Hd,wE,wW),skin],[()=>dot(E,wE),skin],[()=>seg(S,[lerp(S[0],E[0],.8),lerp(S[1],E[1],.8)],wS,16),sleeve],[()=>dot(S,wS),sleeve]]
      :[[()=>seg(S,E,wS,wE),sleeve],[()=>dot(E,wE),sleeve],[()=>seg(E,Hd,wE,wW),sleeve],[()=>dot(S,wS),sleeve]];
    x.lineJoin='round';for(const[f]of parts){f();x.lineWidth=K(13);x.strokeStyle=PINK;x.stroke();x.fillStyle=PINK;x.fill();}
    for(const[f,c]of parts){f();x.fillStyle=c;x.fill();}
    if(o.plaid||o.stripes){x.save();x.setLineDash(o.plaid?[10,14]:[12,14]);x.lineCap='butt';x.lineWidth=ss?30:26;x.strokeStyle=o.plaid?'rgba(0,0,0,.22)':o.stripes;x.beginPath();x.moveTo(S[0],S[1]);x.lineTo(ss?lerp(S[0],E[0],.8):E[0],ss?lerp(S[1],E[1],.8):E[1]);if(!ss)x.lineTo(Hd[0],Hd[1]);x.stroke();x.restore();}
    // underside shadow + light rim on top
    x.fillStyle=`rgba(30,15,40,${sh2})`;if(!ss){seg(S,E,wS,wE,.15,1);x.fill();seg(E,Hd,wE,wW,.15,1);x.fill();dot(E,wE*.85);x.fill();}else{seg(S,[lerp(S[0],E[0],.8),lerp(S[1],E[1],.8)],wS,16,.15,1);x.fill();}
    x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=3;x.lineCap='round';for(const[A,B,wa,wb]of ss?[[S,[lerp(S[0],E[0],.75),lerp(S[1],E[1],.75)],wS,16]]:[[S,E,wS,wE],[E,Hd,wE,wW]]){const[nx,ny,ux,uy]=nrm(A,B);x.beginPath();x.moveTo(A[0]-nx*wa*.62+ux*8,A[1]-ny*wa*.62+uy*8);x.lineTo(B[0]-nx*wb*.62-ux*6,B[1]-ny*wb*.62-uy*6);x.stroke();}
    if(!ss){// fabric folds on the inside of the elbow
      const u1=nrm(E,S),u2=nrm(E,Hd),bx=-(u1[2]+u2[2]),by=-(u1[3]+u2[3]),bl=Math.hypot(bx,by);
      if(bl>.35){const qx=bx/bl,qy=by/bl,px2=-qy,py2=qx;x.strokeStyle='rgba(26,18,16,.55)';x.lineWidth=K(3);
        for(const[o2,ln]of[[-2,9],[5,6]]){const cx=exx-qx*o2,cy=eyy-qy*o2;x.beginPath();x.moveTo(cx-px2*ln,cy-py2*ln);x.quadraticCurveTo(cx-qx*3,cy-qy*3,cx+px2*ln,cy+py2*ln);x.stroke();}}
      // cuff band
      const C=[hx2-Math.cos(ang)*26,hy2-Math.sin(ang)*26];seg(C,Hd,13.5,13);x.fillStyle=o.cuff||dk(sleeve,.84);x.fill();x.lineWidth=K(4);x.strokeStyle=PINK;x.stroke();
      if(o.rings){const[nx,ny]=nrm(C,Hd);x.lineWidth=4;x.strokeStyle=o.rings;for(const dd of[-6,-13]){const qx=C[0]+Math.cos(ang)*dd,qy=C[1]+Math.sin(ang)*dd;x.beginPath();x.moveTo(qx-nx*13,qy-ny*13);x.lineTo(qx+nx*13,qy+ny*13);x.stroke();}}
      if(o.patch&&s2<0&&!dark){const qx=lerp(S[0],exx,.4),qy=lerp(S[1],eyy,.4);x.beginPath();x.moveTo(qx-11,qy-12);x.lineTo(qx+11,qy-12);x.lineTo(qx+11,qy+4);x.lineTo(qx,qy+14);x.lineTo(qx-11,qy+4);x.closePath();olf(x,o.patch,3);}}
    else{const M=[lerp(S[0],E[0],.8),lerp(S[1],E[1],.8)],[nx,ny]=nrm(S,M);x.lineWidth=K(5);x.strokeStyle=PINK;x.beginPath();x.moveTo(M[0]-nx*16,M[1]-ny*16);x.lineTo(M[0]+nx*16,M[1]+ny*16);x.stroke();}
    const hk=key.slice(1),pr=p.prop&&(p.propHand||'R')===hk?p.prop:null;
    if(pr&&!dark)pprop(P,x,pr,hx2,hy2,ang,s2);
    // mitten: rounded palm, separated thumb, finger split, light rim; outlined in a slightly lighter ink so hands pop on dark coats
    const HI='#3d2f2b';x.save();x.translate(hx2,hy2);x.rotate(ang);x.lineJoin='round';
    rr(x,-4,-19,50,38,19);x.fillStyle=glove;x.fill();x.lineWidth=K(6);x.strokeStyle=HI;x.stroke();
    x.save();rr(x,-4,-19,50,38,19);x.clip();x.fillStyle='rgba(30,15,40,.18)';x.fillRect(-6,s2>0?4:-24,56,20);x.restore();
    x.strokeStyle='rgba(255,255,255,.45)';x.lineWidth=4;x.beginPath();x.moveTo(6,-s2*12);x.quadraticCurveTo(24,-s2*16,38,-s2*10);x.stroke();
    x.strokeStyle=HI;x.lineWidth=K(3);x.beginPath();x.moveTo(26,s2*4);x.quadraticCurveTo(36,s2*3,45,s2*3);x.stroke();
    x.beginPath();x.ellipse(10,-s2*21,10,14,s2*.75,0,2*PI);x.fillStyle=glove;x.fill();x.lineWidth=K(5);x.strokeStyle=HI;x.stroke();
    x.strokeStyle='rgba(255,255,255,.45)';x.lineWidth=3;x.beginPath();x.arc(8,-s2*23,5,PI*1.1,PI*1.7);x.stroke();x.restore();
    P['dbgE'+hk]=[...IKD,exx|0,eyy|0];P['hand'+hk]=[hx2+OX,hy2+FOOT];P['elb'+hk]=[exx+OX,eyy+FOOT];P['sh'+hk]=[S[0]+OX,S[1]+FOOT];};
  const sleeve0=typeof o.sleeve==='string'?o.sleeve:coat;
  const rgb=h=>{if(h[0]==='#'&&h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];return h[0]==='#'?[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]:h.match(/[\d.]+/g).map(Number);},lum=h=>{const[r,g2,b]=rgb(h);return(.3*r+.59*g2+.11*b)/255;};
  let gloveC=o.glove||'#5a3a22';{const lg=lum(gloveC),ls=lum(sleeve0);if(Math.abs(lg-ls)<.2){const[r,g2,b]=rgb(gloveC),m=lg<.55?.42:-.35;gloveC=m>0?`rgb(${r+(255-r)*m|0},${g2+(255-g2)*m|0},${b+(255-b)*m|0})`:dk(gloveC,.65);}}   // gloves always contrast with the sleeve
  const SHL=[lerp(222,300+prof*6,pw),lerp(585,592,pw)],SHR=[lerp(378,300-prof*4,pw),lerp(585,588,pw)];   // shoulders (profile: both near the middle)
  const backKey=prof>0?'hL':'hR',armsList=[[-1,'hL',SHL],[1,'hR',SHR]];
  // ---- long hair behind everything
  const headT=()=>{x.translate(300,555+UY+(p.hdrop||0));x.rotate(p.tilt||0);x.scale(hs,hs);x.translate(-300,-555);};
  if(o.hairS==='long'){x.save();headT();const hx=300+turn*10,hy=418,R=136;x.beginPath();x.moveTo(hx-R-12,hy-10);x.bezierCurveTo(hx-R-30,hy+150,hx-R-6,hy+250,hx-R+30,hy+300);x.lineTo(hx+R-30,hy+300);x.bezierCurveTo(hx+R+6,hy+250,hx+R+30,hy+150,hx+R+12,hy-10);x.ellipse(hx,hy-10,R+12,R+10,0,0,PI,true);x.closePath();olf(x,o.hair,9);
    x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=4;for(const s of[-1,1])for(let i=0;i<3;i++){x.beginPath();x.moveTo(hx+s*(R-10-i*16),hy+40);x.quadraticCurveTo(hx+s*(R+8-i*14),hy+170,hx+s*(R-18-i*18),hy+290);x.stroke();}x.restore();}
  if(o.hood){x.save();x.translate(0,UY);blob(x,[[240,560,62],[360,560,62],[300,580,70]],dk(coat,.85),10);x.restore();}
  // ---- legs (stick + knee) and boots
  const legs=()=>{for(const s of[-1,1]){const hipX=300+s*lerp(28,10,pw),hipY=888+UY;let ax=300+s*38,ay=1112,kd=s,tilt=0,f=s*.35,lift=0;
    if(gt){const ph=gt.ph+(s>0?PI:0),fw=Math.sin(ph);lift=Math.max(0,Math.cos(ph))*gt.lift;ax+=gt.d?gt.d*fw*gt.sw:s*6*fw*(gt.w??1);ay-=lift;if(gt.d){kd=gt.d;f=gt.d;tilt=gt.d*(-lift*.006+fw*.08);}else{kd=s;tilt=s*lift*.004;}}
    let [kx,ky,fx,fy]=lik([hipX,hipY],[ax,ay],113,kd);
    if(sit>0){const skx=dir?hipX+dir*96:hipX+s*34,sky=dir?hipY+24:hipY+44,sax=dir?skx+dir*10:hipX+s*42;kx=lerp(kx,skx,sit);ky=lerp(ky,sky,sit);fx=lerp(fx,sax,sit);fy=lerp(fy,1112,sit);if(dir)f=dir;}
    x.lineWidth=K(13);x.strokeStyle=PINK;x.beginPath();x.moveTo(hipX,hipY);x.lineTo(kx,ky);x.lineTo(fx,fy);x.stroke();
    const cs=1-cl(lift/70)*.5-(P._jh||0)*1.4;if(cs>.15){x.fillStyle=`rgba(20,12,10,${.42*cs})`;x.beginPath();x.ellipse(fx+f*10,1158+(P._jh||0)*0,40*cs+6,9*cs+2,0,0,2*PI);x.fill();}
    boot(x,fx,fy,f,o.boot||'#5a3a22',tilt,o.sole);}};
  if(!(sit>.5))legs();
  // ---- torso + clothes (upper body moves with UY)
  if(prof&&pw>=.5){const bk=armsList.find(a=>a[1]===backKey);drawArm(bk[0],bk[1],[bk[2][0],bk[2][1]+UY],pw);}   // far arm: darker, behind the body
  x.save();x.translate(0,UY);if(pw>0){x.translate(300,0);x.scale(1-.16*pw,1);x.translate(-300,0);}
  if(o.shorts){for(const s of[-1,1]){rr(x,300+s*4-(s<0?84:0),tb-30,84,90,14);olf(x,o.shorts,8);}dash(x,[226,tb+48,290,tb+48],'rgba(0,0,0,.25)',2.5);dash(x,[310,tb+48,374,tb+48],'rgba(0,0,0,.25)',2.5);}
  if(o.pencil){rr(x,206,tb-40,188,112,14);olf(x,o.pencil,8);x.fillStyle='rgba(30,15,40,.18)';x.fillRect(340,tb-36,50,104);dash(x,[300,tb+20,300,tb+68],'rgba(0,0,0,.3)',2.5);}
  if(o.skirt){x.beginPath();x.moveTo(214,tb-60);x.lineTo(386,tb-60);x.quadraticCurveTo(440,tb+40,452,tb+92);x.quadraticCurveTo(300,tb+122,148,tb+92);x.quadraticCurveTo(160,tb+40,214,tb-60);x.closePath();olf(x,o.skirtC||coat,9);
    x.save();x.clip();x.fillStyle='rgba(0,0,0,.14)';x.beginPath();x.moveTo(330,tb-60);x.quadraticCurveTo(380,tb+20,400,tb+130);x.lineTo(470,tb+130);x.lineTo(470,tb-60);x.fill();
    x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=4;for(const fx2 of[-80,-30,30,80]){x.beginPath();x.moveTo(300+fx2*.4,tb-10);x.quadraticCurveTo(300+fx2*.9,tb+60,300+fx2*1.25,tb+110);x.stroke();}x.restore();}
  torsoRef();x.fillStyle=coat;x.fill();x.save();x.clip();
  // fabric texture
  x.globalAlpha=.07;x.fillStyle=ppat(x);x.fillRect(150,tt-10,300,tb-tt+20);x.globalAlpha=1;
  if(o.plaid){x.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<9;i++){x.fillRect(180+i*34,tt,12,tb-tt);}for(let j=0;j<12;j++)x.fillRect(180,tt+8+j*34,240,12);x.fillStyle='rgba(255,240,200,.25)';for(let i=0;i<9;i++)x.fillRect(195+i*34,tt,3,tb-tt);}
  if(o.stripes){x.fillStyle=o.stripes;for(let j=0;j<6;j++)x.fillRect(180,tt+70+j*56,240,22);}
  if(o.reflect){for(const y of[tt+170,tb-80]){x.fillStyle=o.reflect;x.fillRect(150,y,300,34);x.fillStyle='#e9eef2';x.fillRect(150,y+11,300,12);}}
  if(o.foil){x.fillStyle='rgba(255,255,255,.45)';for(const[a,w2]of[[150,26],[214,10],[300,34],[376,12]]){x.beginPath();x.moveTo(a,tt);x.lineTo(a+w2,tt);x.lineTo(a+w2+90,tb);x.lineTo(a+90,tb);x.closePath();x.fill();}x.strokeStyle='rgba(60,70,85,.3)';x.lineWidth=4;for(let j=0;j<5;j++){x.beginPath();x.moveTo(190,tt+90+j*60);x.quadraticCurveTo(300,tt+70+j*60,410,tt+92+j*60);x.stroke();}x.fillStyle='#ffc61a';x.fillRect(180,tb-120,240,14);}
  if(o.blouse){x.fillStyle=o.blouse;x.beginPath();x.moveTo(206,tt+30);x.quadraticCurveTo(208,tt,232,tt);x.lineTo(368,tt);x.quadraticCurveTo(392,tt,394,tt+30);x.lineTo(398,tt+170);x.lineTo(202,tt+170);x.closePath();x.fill();
    x.fillStyle=coat;x.beginPath();x.moveTo(206,tt+120);x.quadraticCurveTo(250,tt+150,262,tt+100);x.lineTo(338,tt+100);x.quadraticCurveTo(350,tt+150,394,tt+120);x.lineTo(420,tb);x.lineTo(180,tb);x.closePath();x.fill();x.lineWidth=K(6);x.strokeStyle=PINK;x.stroke();
    x.strokeStyle='rgba(0,0,0,.2)';x.lineWidth=3;for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*20,tt+30);x.lineTo(300+s*28,tt+96);x.stroke();}}
  if(o.shirt&&!o.labcoat){x.beginPath();x.moveTo(255,tt);x.lineTo(300,tt+110);x.lineTo(345,tt);x.closePath();x.fillStyle=o.shirt;x.fill();}
  if(o.labcoat){x.beginPath();x.moveTo(250,tt);x.lineTo(300,tt+170);x.lineTo(350,tt);x.closePath();x.fillStyle=o.shirt;x.fill();
    x.lineWidth=K(6);x.strokeStyle=PINK;x.beginPath();x.moveTo(300,tt+170);x.lineTo(300,tb);x.stroke();x.fillStyle='rgba(0,0,0,.08)';x.fillRect(300,tt+170,8,tb);
    if(o.shirt&&!o.tie){x.beginPath();x.moveTo(272,tt);x.quadraticCurveTo(300,tt+40,328,tt);x.lineWidth=K(5);x.stroke();}}
  if(o.overalls){x.fillStyle=o.overalls;x.beginPath();x.moveTo(236,tt+130);x.lineTo(364,tt+130);x.lineTo(366,tt+230);x.quadraticCurveTo(420,tt+226,430,tt+240);x.lineTo(430,tb+10);x.lineTo(170,tb+10);x.lineTo(170,tt+240);x.quadraticCurveTo(180,tt+226,234,tt+230);x.closePath();x.fill();x.lineWidth=K(6);x.strokeStyle=PINK;x.stroke();
    x.globalAlpha=.12;x.fillStyle=ppat(x);x.fill();x.globalAlpha=1;dash(x,[246,tt+142,354,tt+142,354,tt+220,246,tt+220,246,tt+142],'rgba(255,215,120,.85)',3);
    pocket(x,262,tt+160,76,52,dk(o.overalls,.92),{stitchC:'rgba(255,215,120,.85)',buttons:'#d9d4cc'});
    for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*92,tt-6);x.lineTo(300+s*92+s*14,tt-6);x.lineTo(300+s*62+s*14,tt+140);x.lineTo(300+s*62-s*12,tt+140);x.closePath();olf(x,o.overalls,6);
      x.beginPath();x.arc(300+s*60,tt+142,11,0,2*PI);olf(x,'#d9d4cc',4);}}
  if(o.vest){x.fillStyle=o.vest;x.beginPath();x.moveTo(206,tt+10);x.lineTo(262,tt);x.lineTo(286,tt+150);x.lineTo(314,tt+150);x.lineTo(338,tt);x.lineTo(394,tt+10);x.lineTo(430,tb+10);x.lineTo(170,tb+10);x.closePath();x.fill();x.lineWidth=K(6);x.strokeStyle=PINK;x.stroke();
    for(const yy of[tt+200,tt+272]){x.beginPath();x.rect(170,yy,260,24);x.fillStyle='#e3e8ee';x.fill();x.lineWidth=K(4);x.stroke();x.fillStyle='rgba(255,255,255,.7)';x.fillRect(170,yy+5,260,4);}
    for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*58,tt);x.lineTo(300+s*80,tt);x.lineTo(300+s*44,tt+200);x.lineTo(300+s*24,tt+200);x.closePath();x.fillStyle='#e3e8ee';x.fill();x.lineWidth=K(4);x.stroke();}}
  if(o.zip){x.lineWidth=K(5);x.strokeStyle=PINK;x.beginPath();x.moveTo(300,tt+150);x.lineTo(300,tb);x.stroke();x.strokeStyle='#c7c7c7';x.lineWidth=2;for(let yy=tt+156;yy<tb;yy+=9){x.beginPath();x.moveTo(295,yy);x.lineTo(305,yy);x.stroke();}
    rr(x,293,tt+176,14,24,4);olf(x,'#c7c7c7',3);}
  if(o.collar==='mandarin'){x.beginPath();x.rect(236,tt-6,128,34);olf(x,o.coat,6);}
  if(o.kerchief){x.beginPath();x.moveTo(250,tt+10);x.quadraticCurveTo(300,tt+60,350,tt+10);x.lineTo(350,tt+34);x.quadraticCurveTo(300,tt+80,250,tt+34);x.closePath();olf(x,o.kerchief,5);
    x.beginPath();x.moveTo(300,tt+56);x.lineTo(270,tt+130);x.lineTo(300,tt+116);x.lineTo(330,tt+130);x.closePath();olf(x,o.kerchief,5);x.beginPath();x.arc(300,tt+58,12,0,2*PI);olf(x,dk(o.kerchief,.85),4);}
  if(o.dbl){for(const s of[-1,1])for(const by of[tt+90,tt+160,tt+230]){x.beginPath();x.arc(300+s*44,by,10,0,2*PI);olf(x,o.dbl,4);x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.arc(300+s*44-3,by-3,3,0,2*PI);x.fill();}
    if(!o.lapel){x.lineWidth=K(5);x.strokeStyle='rgba(0,0,0,.35)';x.beginPath();x.moveTo(236,tt+28);x.quadraticCurveTo(330,tt+60,346,tt+290);x.stroke();}}
  if(o.tie){x.beginPath();x.moveTo(300,tt+8);x.lineTo(284,tt+30);x.lineTo(294,tt+124);x.lineTo(300,tt+136);x.lineTo(306,tt+124);x.lineTo(316,tt+30);x.closePath();olf(x,o.tie,5);
    x.beginPath();x.moveTo(288,tt+6);x.lineTo(312,tt+6);x.lineTo(306,tt+30);x.lineTo(294,tt+30);x.closePath();olf(x,dk(o.tie,.85),4);x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=4;x.beginPath();x.moveTo(292,tt+50);x.lineTo(308,tt+66);x.moveTo(294,tt+80);x.lineTo(306,tt+92);x.stroke();}
  if(o.collar==='point'){for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*58,tt-6);x.lineTo(300+s*6,tt+12);x.lineTo(300+s*34,tt+56);x.closePath();olf(x,o.collarC||o.shirt||'#fff',5);}}
  if(o.collar==='round'){for(const s of[-1,1]){x.beginPath();x.moveTo(300,tt+4);x.quadraticCurveTo(300+s*10,tt+52,300+s*50,tt+40);x.quadraticCurveTo(300+s*70,tt+20,300+s*62,tt-6);x.closePath();olf(x,o.collarC,5);}}
  if(o.lapel){const lc=o.labcoat?o.coat:dk(coat,.92),lb=o.labcoat?170:150;for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*62,tt-4);x.lineTo(300+s*4,tt+lb);x.lineTo(300+s*28,tt+lb-50);x.lineTo(300+s*58,tt+70);x.lineTo(300+s*76,tt+56);x.lineTo(300+s*90,tt);x.closePath();olf(x,lc,6);}}
  if(o.pocketSq){x.beginPath();x.rect(326,tt+100,48,10);olf(x,dk(coat,.85),4);x.beginPath();x.moveTo(330,tt+100);x.lineTo(340,tt+84);x.lineTo(352,tt+98);x.lineTo(362,tt+82);x.lineTo(370,tt+100);x.closePath();olf(x,o.pocketSq,4);}
  if(o.chestPockets)for(const s of[-1,1])pocket(x,300+s*58-30,tt+80,60,64,dk(coat,1.06),o);
  if(o.pens){for(const[i,c2]of[[0,'#2e6fd8'],[1,'#d23b30'],[2,'#222']]){x.beginPath();x.rect(330+i*12,tt+96-(i%2)*8,8,40);olf(x,c2,3);}x.beginPath();x.rect(322,tt+120,56,46);olf(x,dk(coat,.95),5);dash(x,[328,tt+130,372,tt+130],'rgba(0,0,0,.25)',2);}
  if(o.tag){rr(x,236,tt+130,50,24,4);olf(x,'#ffffff',4);x.fillStyle='#2e6fd8';x.fillRect(236,tt+130,50,7);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(244,tt+143,32,4);}
  if(o.flaps){for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*44,tt+262);x.lineTo(300+s*96,tt+262);x.lineTo(300+s*98,tt+284);x.lineTo(300+s*42,tt+284);x.closePath();olf(x,dk(coat,.9),5);}}
  if(o.kangaroo){x.beginPath();x.moveTo(236,tb-150);x.lineTo(364,tb-150);x.lineTo(392,tb-62);x.lineTo(208,tb-62);x.closePath();olf(x,dk(coat,.93),6);dash(x,[246,tb-138,354,tb-138],'rgba(255,255,255,.4)',2.5);
    x.beginPath();x.rect(170,tb-46,260,50);olf(x,dk(coat,.88),6);}
  if(o.strings){for(const s of[-1,1]){x.lineWidth=K(8);x.strokeStyle=PINK;x.beginPath();x.moveTo(300+s*22,tt+4);x.quadraticCurveTo(300+s*28,tt+70,300+s*20,tt+120);x.stroke();x.lineWidth=4;x.strokeStyle='#f4efe4';x.stroke();
    x.beginPath();x.rect(300+s*20-5,tt+116,10,16);olf(x,'#cfcfcf',3);}}
  if(o.buttons&&!o.dbl){const bs=o.blouse?[tt+50,tt+80]:[tt+170,tt+215,tt+260];for(const by of bs){x.beginPath();x.arc(300,by,o.blouse?6:9,0,2*PI);olf(x,o.buttons,3);}}
  if(o.badge){const bx=o.chestPockets?358:355,by=o.chestPockets?tt+70:tt+75;x.beginPath();for(let i=0;i<10;i++){const r=i%2?11:24,a=i*PI/5-PI/2;x.lineTo(bx+Math.cos(a)*r,by+Math.sin(a)*r);}x.closePath();olf(x,o.badge,4);x.beginPath();x.arc(bx,by,7,0,2*PI);x.fillStyle=dk(o.badge,.75);x.fill();}
  if(o.nameBar){rr(x,214,tt+60,52,14,3);olf(x,'#e8c14a',3);}
  if(o.stetho){x.lineWidth=K(12);x.strokeStyle=PINK;const st=()=>{x.beginPath();x.moveTo(256,tt+2);x.bezierCurveTo(240,tt+100,262,tt+170,300,tt+178);x.bezierCurveTo(338,tt+170,360,tt+100,344,tt+2);x.stroke();x.beginPath();x.moveTo(300,tt+178);x.quadraticCurveTo(318,tt+220,356,tt+226);x.stroke();};
    st();x.lineWidth=5;x.strokeStyle='#3b4a5a';st();x.beginPath();x.arc(362,tt+228,15,0,2*PI);olf(x,'#cfd6de',5);x.beginPath();x.arc(362,tt+228,6,0,2*PI);x.fillStyle='#8a96a3';x.fill();}
  if(o.knit){x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=3;for(let xx=196;xx<410;xx+=12){x.beginPath();x.moveTo(xx,tt+10);x.lineTo(xx,tb);x.stroke();}x.fillStyle=dk(coat,.88);x.fillRect(180,tb-34,240,34);x.strokeStyle='rgba(0,0,0,.18)';for(let xx=186;xx<420;xx+=9){x.beginPath();x.moveTo(xx,tb-32);x.lineTo(xx,tb);x.stroke();}
    x.lineWidth=K(5);x.strokeStyle=PINK;x.beginPath();x.moveTo(300,tt+110);x.lineTo(300,tb);x.stroke();for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*40,tt-2);x.lineTo(300,tt+110);x.stroke();}}
  if(o.webbing){for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*70,tt-6);x.lineTo(300+s*92,tt-6);x.lineTo(300-s*40,tb-60);x.lineTo(300-s*64,tb-60);x.closePath();olf(x,o.webbing,5);dash(x,[300+s*80,tt+4,300-s*52,tb-66],'rgba(255,255,255,.25)',2);}
    rr(x,284,tt+150,32,30,5);olf(x,'#8f979f',4);}
  if(o.panel){rr(x,248,tt+120,104,74,10);olf(x,'#cfd6de',6);for(const[i,c2]of[[0,'#e53935'],[1,'#ffc61a'],[2,'#2e6fd8']]){x.beginPath();x.arc(268+i*30,tt+142,9,0,2*PI);olf(x,c2,3);}x.fillStyle='#3b4a5a';x.fillRect(262,tt+164,76,14);x.fillStyle='#8fe0ff';x.fillRect(266,tt+167,40,8);
    for(const s of[-1,1]){x.lineWidth=K(10);x.strokeStyle=PINK;x.beginPath();x.moveTo(300+s*52,tt+160);x.quadraticCurveTo(300+s*96,tt+200,300+s*80,tt+260);x.stroke();x.lineWidth=5;x.strokeStyle='#9aa4ae';x.stroke();}}
  if(o.flagPatch){x.beginPath();x.arc(232,tt+70,20,0,2*PI);olf(x,'#2e6fd8',4);x.fillStyle='#fff';x.fillRect(216,tt+66,32,8);x.fillStyle='#e53935';x.beginPath();x.arc(232,tt+70,6,0,2*PI);x.fill();}
  if(o.wings){x.save();x.translate(240,tt+80);x.beginPath();x.moveTo(-44,-4);x.quadraticCurveTo(-20,-16,-6,-4);x.lineTo(6,-4);x.quadraticCurveTo(20,-16,44,-4);x.quadraticCurveTo(24,4,8,4);x.lineTo(-8,4);x.quadraticCurveTo(-24,4,-44,-4);x.closePath();olf(x,o.wings,3);x.beginPath();x.arc(0,0,7,0,2*PI);olf(x,'#1f2a44',3);x.restore();}
  if(o.sash){x.beginPath();x.rect(160,tb-104,280,50);olf(x,o.sash,6);x.strokeStyle='rgba(0,0,0,.28)';x.lineWidth=4;for(const k of[-90,-74]){x.beginPath();x.moveTo(170,tb+k);x.quadraticCurveTo(300,tb+k+14,430,tb+k);x.stroke();}for(const[a,b]of[[214,22],[238,-6]]){x.beginPath();x.moveTo(236,tb-76);x.lineTo(a-14,tb-18+b);x.lineTo(a+20,tb-12+b);x.lineTo(250,tb-72);x.closePath();olf(x,o.sash,5);}x.beginPath();x.arc(242,tb-80,17,0,2*PI);olf(x,dk(o.sash,.85),5);}   // tied waist sash
  if(o.belt){x.beginPath();x.rect(160,tb-72,280,28);olf(x,o.belt,5);dash(x,[170,tb-58,430,tb-58],'rgba(255,255,255,.2)',2);rr(x,282,tb-76,36,36,5);olf(x,'#d9b54a',4);x.fillStyle=o.belt;x.fillRect(292,tb-66,16,16);
    if(o.pouch){rr(x,206,tb-82,40,52,7);olf(x,dk(o.belt,1.15),5);rr(x,350,tb-90,30,60,8);olf(x,'#222',5);x.fillStyle='#d23b30';x.fillRect(360,tb-84,10,6);}}
  if(o.beltThin){x.beginPath();x.rect(160,tb-64,280,16);olf(x,o.beltThin,4);x.beginPath();x.rect(290,tb-68,20,24);olf(x,'#e8c14a',3);}
  if(o.stitch){dash(x,[200,tb-14,400,tb-14]);dash(x,[214,tt+40,206,tb-30],'rgba(255,255,255,.35)');}
  if(o.stains){for(const[a,b,r]of[[240,tt+250,9],[352,tt+210,6],[262,tt+300,5]]){x.fillStyle='rgba(160,110,60,.35)';x.beginPath();x.ellipse(a,b,r*1.4,r,.4,0,2*PI);x.fill();}}
  // cel shadow on the right side + soft hatching in it, light rim on the left
  if(o.shade!==false){const g1=x.createLinearGradient(318,0,412,0);g1.addColorStop(0,'rgba(30,15,40,0)');g1.addColorStop(.45,'rgba(30,15,40,.13)');g1.addColorStop(1,'rgba(30,15,40,.24)');x.fillStyle=g1;x.fillRect(318,tt-10,110,tb-tt+20);
    const g2=x.createLinearGradient(0,tt,0,tt+46);g2.addColorStop(0,'rgba(30,15,40,.2)');g2.addColorStop(1,'rgba(30,15,40,0)');x.fillStyle=g2;x.fillRect(170,tt,260,46);
    const g3=x.createLinearGradient(190,0,236,0);g3.addColorStop(0,'rgba(255,255,255,.3)');g3.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g3;x.fillRect(180,tt+20,56,tb-tt-40);
    x.strokeStyle='rgba(0,0,0,.07)';x.lineWidth=2;for(let yy=tt+20;yy<tb;yy+=12){x.beginPath();x.moveTo(370,yy);x.lineTo(420,yy+30);x.stroke();}
    const gg=x.createLinearGradient(0,tb-60,0,tb);gg.addColorStop(0,'rgba(0,0,0,0)');gg.addColorStop(1,'rgba(0,0,0,.14)');x.fillStyle=gg;x.fillRect(150,tb-60,300,60);}
  x.restore();torsoRef();x.lineWidth=K(12);x.strokeStyle=PINK;x.stroke();
  if(o.bowtie){const bc=o.bowtie;for(const s of[-1,1]){x.beginPath();x.moveTo(300,tt+10);x.lineTo(300+s*44,tt-12);x.quadraticCurveTo(300+s*52,tt+10,300+s*44,tt+32);x.closePath();olf(x,bc,6);x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=3;x.beginPath();x.moveTo(300+s*14,tt+6);x.lineTo(300+s*34,tt-2);x.moveTo(300+s*14,tt+14);x.lineTo(300+s*34,tt+22);x.stroke();}
    rr(x,288,tt-2,24,24,7);olf(x,dk(bc,.85),5);x.fillStyle='rgba(255,255,255,.85)';for(const[a,b]of[[-30,0],[-22,16],[26,4],[34,18]]){x.beginPath();x.arc(300+a,tt+b,3.2,0,7);x.fill();}}   // polka-dot bow tie at the collar
  if(o.rosette){const rc=o.rosette,rX=236,rY=tt+96;for(const s of[-1,1]){x.beginPath();x.moveTo(rX+s*4,rY+10);x.lineTo(rX+s*26,rY+92);x.lineTo(rX+s*14,rY+80);x.lineTo(rX+s*4,rY+96);x.lineTo(rX-s*6,rY+16);x.closePath();olf(x,dk(rc,.85),5);}
    x.beginPath();for(let i=0;i<=24;i++){const a=i/24*2*PI,r=i%2?30:38;x.lineTo(rX+Math.cos(a)*r,rY+Math.sin(a)*r);}x.closePath();olf(x,rc,5);x.beginPath();x.arc(rX,rY,19,0,2*PI);olf(x,'#ffd24a',4);x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.arc(rX-6,rY-6,5,0,7);x.fill();
    x.strokeStyle='rgba(150,90,0,.6)';x.lineWidth=3;x.beginPath();x.moveTo(rX-6,rY-8);x.lineTo(rX+2,rY-12);x.lineTo(rX+2,rY+10);x.stroke();}   // first-prize rosette pinned on the chest
  if(o.ring){rr(x,226,tt-22,148,34,14);olf(x,'#b8c0c8',7);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(240,tt-16,60,6);}
  if(o.apron){x.beginPath();x.moveTo(214,tt+190);x.lineTo(386,tt+190);x.lineTo(398,tb+90);x.quadraticCurveTo(300,tb+100,202,tb+90);x.closePath();olf(x,o.apron,8);x.save();x.clip();x.fillStyle='rgba(30,15,40,.1)';x.fillRect(350,tt+190,60,400);
    if(o.stains){x.fillStyle='rgba(170,110,60,.35)';x.beginPath();x.ellipse(270,tb+20,14,9,.3,0,2*PI);x.fill();x.beginPath();x.ellipse(340,tb-40,8,6,0,0,2*PI);x.fill();}x.restore();
    if(o.wheat){x.save();x.translate(300,tb-62);x.lineCap='round';x.lineWidth=4;x.strokeStyle='#b5752a';x.beginPath();x.moveTo(0,10);x.lineTo(0,-60);x.stroke();for(let i=0;i<4;i++)for(const s of[-1,1]){x.beginPath();x.ellipse(s*10,-14-i*14,6,11,s*.6,0,2*PI);olf(x,'#f0b23c',3);}x.restore();}   // wheat ear on the apron bib
    rr(x,256,tb-40,88,50,8);olf(x,o.apron,5);dash(x,[262,tb-30,338,tb-30],'rgba(0,0,0,.25)',2);
    x.lineWidth=K(7);x.strokeStyle=PINK;x.beginPath();x.moveTo(214,tt+194);x.quadraticCurveTo(196,tt+200,188,tt+232);x.stroke();}
  if(sit>.5){x.translate(0,-UY);legs();x.translate(0,UY);}   // seated legs come toward camera: in front of the torso
  x.restore();
  // ---- head
  x.save();headT();
  const hx=300,hy=418,R=136,skin=o.skin||'#ffffff';
  if(o.hairS==='side'){blob(x,[[hx-R+4,hy-40,34],[hx-R-6,hy-6,30],[hx-R+14,hy-74,26],[hx+R-4,hy-40,34],[hx+R+6,hy-6,30],[hx+R-14,hy-74,26]],o.hair,9);}
  if(o.hairS==='bun'){x.beginPath();x.arc(hx,hy-R-10,44,0,2*PI);olf(x,o.hair,9);}
  if(o.hairS!=='long'&&o.cap!=='hard')for(const s of[-1,1]){const ex0=hx+s*(R-6)-turn*12;x.beginPath();x.ellipse(ex0,hy+18,22,26,0,0,2*PI);olf(x,skin,8);x.strokeStyle='rgba(26,18,16,.45)';x.lineWidth=K(3);x.beginPath();x.arc(ex0+s*4,hy+18,11,s>0?-PI*.5:PI*.5,s>0?PI*.5:PI*1.5);x.stroke();}
  x.beginPath();x.ellipse(hx,hy,R,R*.93,0,0,2*PI);olf(x,skin,11);
  x.save();x.clip();x.filter='blur(6px)';x.fillStyle='rgba(40,30,60,.1)';x.beginPath();x.ellipse(hx-30+turn*40,hy-10,R,R*.98,0,0,2*PI);x.rect(-100,0,800,1200);x.fill('evenodd');x.filter='none';x.restore();
  const lk=p.look||[0,0],ex=hx+turn*40+lk[0]*16,ey=hy+6+lk[1]*10,eg=46*(1-.16*Math.abs(turn));
  // beard sits under the face features
  if(o.beard){x.beginPath();x.moveTo(ex-R*.78,ey+4);x.bezierCurveTo(ex-R*.8,ey+130,ex-50,hy+R+40,ex,hy+R+46);x.bezierCurveTo(ex+50,hy+R+40,ex+R*.8,ey+130,ex+R*.78,ey+4);x.bezierCurveTo(ex+R*.6,ey+70,ex+40,ey+96,ex,ey+96);x.bezierCurveTo(ex-40,ey+96,ex-R*.6,ey+70,ex-R*.78,ey+4);x.closePath();olf(x,o.beard,8);
    x.strokeStyle='rgba(0,0,0,.14)';x.lineWidth=3;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(ex+i*22,ey+110);x.quadraticCurveTo(ex+i*24,ey+130,ex+i*20,ey+150);x.stroke();}}
  if(o.stubble){x.fillStyle='rgba(60,50,60,.16)';x.beginPath();x.ellipse(ex,ey+80,72,34,0,0,PI);x.fill();}
  // eyes
  const eyes=p.eyes||'open',bl=p.blink&&eyes!=='heart'&&eyes!=='star'&&eyes!=='coin'&&eyes!=='happy'&&eyes!=='closed';
  for(const s of[-1,1]){const cx=ex+s*eg,es=1+s*turn*.08;x.save();x.translate(cx,ey);x.scale(es,es);
    x.lineWidth=K(8);x.strokeStyle=PINK;
    if(bl){x.beginPath();x.moveTo(-14,2);x.quadraticCurveTo(0,6,14,2);x.stroke();}
    else if(eyes==='happy'){x.beginPath();x.arc(0,8,15,PI*1.12,PI*1.88);x.stroke();}
    else if(eyes==='closed'){x.beginPath();x.arc(0,-6,15,PI*.15,PI*.85);x.stroke();}
    else if(eyes==='star'){x.beginPath();for(let i=0;i<10;i++){const r=i%2?12:28,a=i*PI/5-PI/2+.12*Math.sin((P._t||0)*6)*s;x.lineTo(Math.cos(a)*r,-2+Math.sin(a)*r);}x.closePath();olf(x,'#ffc928',5);x.fillStyle='#fff';x.beginPath();x.arc(-5,-9,4,0,2*PI);x.fill();}
    else if(eyes==='coin'){const w=Math.max(.25,Math.abs(Math.cos((P._t||0)*3+s)));x.scale(.6+.4*w,1);x.beginPath();x.arc(0,-3,27,0,2*PI);olf(x,'#ffc928',6);x.lineWidth=3.5;x.strokeStyle='#a86a08';x.beginPath();x.arc(0,-3,19,0,2*PI);x.stroke();x.fillStyle='#a86a08';x.font='900 28px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('$',0,-2);x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.ellipse(-11,-15,6,4,-.7,0,2*PI);x.fill();}   // greedy: gold coin eyes
    else if(eyes==='heart'){const k=1+.12*Math.sin((P._t||0)*9);x.scale(k,k);x.beginPath();x.moveTo(0,24);x.bezierCurveTo(-46,-6,-26,-40,0,-18);x.bezierCurveTo(26,-40,46,-6,0,24);x.closePath();olf(x,'#ff2d55',6);x.fillStyle='#fff';x.beginPath();x.ellipse(-11,-12,5,7,.6,0,2*PI);x.fill();}   // in love: beating hearts
    else if(eyes==='x'){x.beginPath();x.moveTo(-12,-12);x.lineTo(12,12);x.moveTo(12,-12);x.lineTo(-12,12);x.stroke();}
    else if(eyes==='wide'){x.beginPath();x.arc(0,-4,24,0,2*PI);olf(x,'#fff',6);x.fillStyle=PINK;x.beginPath();x.arc(lk[0]*5,-2+lk[1]*4,9,0,2*PI);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(lk[0]*5+3,-5,3,0,2*PI);x.fill();}
    else{const sad=eyes==='sad',ry=sad?12:14;x.fillStyle=PINK;x.beginPath();x.ellipse(lk[0]*3,lk[1]*3,10,ry,0,0,2*PI);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(3+lk[0]*3,-5+lk[1]*3,sad?4.5:3.5,0,2*PI);x.fill();
      if(eyes==='smug'){x.fillStyle=skin;x.fillRect(-17,-24,34,23);x.beginPath();x.moveTo(-20,-1);x.quadraticCurveTo(0,-5,20,-1);x.lineWidth=K(8);x.stroke();}
      if(o.lash){x.lineWidth=K(4);x.beginPath();x.moveTo(s*9,-12);x.lineTo(s*20,-20);x.stroke();}}
    x.restore();}
  // brows
  const brow=p.brow||(eyes==='angry'?'angry':eyes==='sad'?'sad':(p.brows?'up':(o.browAlways?'up':null)));
  if(brow){x.lineWidth=K(8);x.strokeStyle=PINK;x.lineCap='round';const ra=(p.brows||0)*10;
    for(const s of[-1,1]){const cx=ex+s*eg,by=ey-34-ra;x.beginPath();
      if(brow==='angry'){x.moveTo(cx+s*20,by-8);x.lineTo(cx-s*14,by+10);}
      else if(brow==='sad'){x.moveTo(cx+s*18,by+8);x.lineTo(cx-s*14,by-8);}
      else{x.moveTo(cx-16,by+2);x.quadraticCurveTo(cx,by-8,cx+16,by+2);}
      x.stroke();}}
  // cheeks: blush, freckles
  const bA=o.blush===false?0:.3+(p.blush||0)*.5+(o.blushS||0)*.2;
  if(bA>0){x.fillStyle=`rgba(255,110,120,${bA})`;for(const s of[-1,1]){x.beginPath();x.ellipse(ex+s*70*(1-.12*Math.abs(turn)),ey+38,20,11,0,0,2*PI);x.fill();}
    if(p.blush>.3){x.strokeStyle=`rgba(220,60,80,${p.blush*.7})`;x.lineWidth=3;for(const s of[-1,1])for(let i=0;i<3;i++){x.beginPath();x.moveTo(ex+s*70-12+i*10,ey+30);x.lineTo(ex+s*70-18+i*10,ey+44);x.stroke();}}}
  if(o.freckles){x.fillStyle='rgba(150,80,40,.55)';for(const s of[-1,1])for(const[a,b]of[[60,26],[74,32],[66,40],[82,24]]){x.beginPath();x.arc(ex+s*a,ey+b,2.6,0,2*PI);x.fill();}}
  // mouth
  const mo=cl(p.mouth||0),smi=p.frown?-.8:(p.smile??.6),my=ey+62,mx=ex+turn*6,mw=(34+smi*8)*(1-.1*Math.abs(turn)),ms=p.mouthS||(mo<.08?'line':'D');
  x.lineCap='round';x.lineJoin='round';
  if(ms==='O'){const r=12+mo*16;x.beginPath();x.ellipse(mx,my+12,r*.8,r,0,0,2*PI);olf(x,'#6a1a1a',6);x.fillStyle='#e5646b';x.beginPath();x.ellipse(mx,my+12+r*.5,r*.45,r*.3,0,0,2*PI);x.fill();}
  else if(ms==='teeth'){const w2=40,h2=18+mo*10;rr(x,mx-w2,my-h2/2,w2*2,h2,8);olf(x,'#ffffff',6);x.lineWidth=K(3);x.strokeStyle=PINK;x.beginPath();x.moveTo(mx-w2+4,my);x.lineTo(mx+w2-4,my);for(let i=-2;i<=2;i++){x.moveTo(mx+i*14,my-h2/2+2);x.lineTo(mx+i*14,my+h2/2-2);}x.stroke();}
  else if(ms==='flat'){x.lineWidth=K(7);x.strokeStyle=PINK;x.beginPath();x.moveTo(mx-26,my+4);x.lineTo(mx+26,my+4);x.stroke();}
  else if(ms==='wavy'){x.lineWidth=K(7);x.strokeStyle=PINK;x.beginPath();x.moveTo(mx-30,my+8);for(let i=1;i<=6;i++)x.lineTo(mx-30+i*10,my+8+(i%2?-6:6));x.stroke();}
  else if(ms==='line'){x.lineWidth=K(o.lips?8:7);x.strokeStyle=o.lips||PINK;x.beginPath();x.moveTo(mx-mw,my-smi*6);x.quadraticCurveTo(mx,my+smi*22,mx+mw,my-smi*6-(p.smirk||0)*12);x.stroke();}
  else{if(smi<0){x.beginPath();x.moveTo(mx-mw,my+14+mo*20);x.quadraticCurveTo(mx,my-10-mo*30,mx+mw,my+14+mo*20);x.closePath();olf(x,'#7a1f1f',6);}
    else{const wd=mw*(1+smi*.25);x.beginPath();x.moveTo(mx-wd,my-4);x.quadraticCurveTo(mx,my-6,mx+wd,my-4-(p.smirk||0)*8);x.quadraticCurveTo(mx+wd*.8,my+16+mo*40,mx,my+18+mo*42);x.quadraticCurveTo(mx-wd*.8,my+16+mo*40,mx-wd,my-4);x.closePath();olf(x,'#7a1f1f',6);
    x.save();x.clip();x.fillStyle='#e5646b';x.beginPath();x.ellipse(mx,my+22+mo*42,wd*.55,14+mo*9,0,0,2*PI);x.fill();x.fillStyle='#fff';x.fillRect(mx-wd,my-8,wd*2,10+mo*3);x.restore();}}
  if(o.must){x.beginPath();x.moveTo(ex,my-14);x.bezierCurveTo(ex-30,my-30,ex-70,my-18,ex-74,my+6);x.bezierCurveTo(ex-46,my-2,ex-22,my-4,ex,my-8);x.bezierCurveTo(ex+22,my-4,ex+46,my-2,ex+74,my+6);x.bezierCurveTo(ex+70,my-18,ex+30,my-30,ex,my-14);olf(x,o.must,6);}
  if(o.glasses){x.lineWidth=K(7);x.strokeStyle=PINK;for(const s of[-1,1]){x.beginPath();x.arc(ex+s*eg,ey,30,0,2*PI);x.stroke();x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=3;x.beginPath();x.arc(ex+s*eg,ey,22,PI*1.15,PI*1.4);x.stroke();x.lineWidth=K(7);x.strokeStyle=PINK;}x.beginPath();x.moveTo(ex-16,ey-4);x.quadraticCurveTo(ex,ey-12,ex+16,ey-4);x.stroke();}
  if(o.eyepatch&&p.eyes!=='coin'){const cx=ex-eg;x.lineCap='round';x.lineWidth=K(8);x.strokeStyle=PINK;x.beginPath();x.moveTo(hx-R+6,hy-6);x.lineTo(cx,ey-16);x.lineTo(hx+R*.8,hy-84);x.stroke();x.beginPath();x.moveTo(cx-34,ey-22);x.quadraticCurveTo(cx,ey-36,cx+34,ey-26);x.quadraticCurveTo(cx+34,ey+26,cx,ey+32);x.quadraticCurveTo(cx-34,ey+24,cx-34,ey-22);x.closePath();olf(x,'#2a2430',6);x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=4;x.beginPath();x.moveTo(cx-20,ey-14);x.quadraticCurveTo(cx,ey-22,cx+18,ey-16);x.stroke();}
  // sweat drop, tears
  if(p.sweat>.05){const a=cl(p.sweat),sx=hx+R*.72,sy=hy-40+((P._t||0)*40%30);x.save();x.globalAlpha=a;x.beginPath();x.moveTo(sx,sy-24);x.quadraticCurveTo(sx+16,sy,sx,sy+10);x.quadraticCurveTo(sx-16,sy,sx,sy-24);olf(x,'#8fd3ff',5);x.fillStyle='#fff';x.beginPath();x.arc(sx-3,sy,3,0,2*PI);x.fill();x.restore();}
  if(p.tears>.05){const a=cl(p.tears);x.save();x.globalAlpha=a;for(const s of[-1,1]){const cx=ex+s*eg;x.fillStyle='#8fd3ff';x.strokeStyle=PINK;x.lineWidth=K(4);x.beginPath();x.moveTo(cx-6,ey+10);x.quadraticCurveTo(cx-10,ey+60,cx-4,ey+80*a+20);x.lineTo(cx+6,ey+80*a+20);x.quadraticCurveTo(cx+10,ey+60,cx+6,ey+10);x.closePath();x.fill();x.stroke();
    const dy2=((P._t||0)*90+s*20)%60;x.beginPath();x.arc(cx+s*16,ey+40+dy2,6,0,2*PI);x.fill();x.stroke();}x.restore();}
  if(o.earring){for(const s of[-1,1]){x.beginPath();x.arc(hx+s*(R-4),hy+40,7,0,2*PI);olf(x,o.earring,3);}}
  // hair (front) + hats
  const hX=hx+turn*8;
  if(o.hairS==='short'||o.hairS==='bun'||(o.hair&&!o.hairS)){x.beginPath();x.moveTo(hX-R+4,hy-30);x.bezierCurveTo(hX-R+10,hy-R-30,hX+R-10,hy-R-40,hX+R-2,hy-30);x.bezierCurveTo(hX+80,hy-80,hX+30,hy-70,hX,hy-88);x.bezierCurveTo(hX-40,hy-70,hX-80,hy-80,hX-R+4,hy-30);x.closePath();olf(x,o.hair,9);
    x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=4;x.beginPath();x.moveTo(hX-60,hy-110);x.quadraticCurveTo(hX,hy-130,hX+60,hy-110);x.stroke();}
  if(o.hairS==='long'){x.beginPath();x.moveTo(hX-R-4,hy+10);x.bezierCurveTo(hX-R,hy-R-20,hX+R,hy-R-36,hX+R+4,hy+10);x.bezierCurveTo(hX+R-30,hy-50,hX+60,hy-80,hX+20,hy-100);x.bezierCurveTo(hX-20,hy-60,hX-90,hy-60,hX-R-4,hy+10);x.closePath();olf(x,o.hair,9);
    x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=4;x.beginPath();x.moveTo(hX-70,hy-108);x.quadraticCurveTo(hX-10,hy-136,hX+50,hy-118);x.stroke();}
  if(o.hairS==='side'){x.strokeStyle=o.hair;x.lineWidth=5;for(let i=-2;i<=2;i++){x.beginPath();x.moveTo(hx-80+i*6,hy-R+30+Math.abs(i)*3);x.quadraticCurveTo(hx+i*10,hy-R-6,hx+70+i*8,hy-R+34);x.stroke();}}
  if(o.hairS==='spiky'||o.hairS==='messy'){const n=o.hairS==='spiky'?11:9;x.beginPath();x.moveTo(hX-R+2,hy-24);for(let i=0;i<=n;i++){const a=PI*1.04+(i/n)*PI*.92,r1=R+(i%2?(o.hairS==='spiky'?46:30):6)+(o.hairS==='messy'?(i*13%17):0);x.lineTo(hX+Math.cos(a)*r1*1.02,hy-10+Math.sin(a)*r1*.95);}x.lineTo(hX+R-2,hy-24);x.bezierCurveTo(hX+70,hy-70,hX+20,hy-96,hX-10,hy-80);x.bezierCurveTo(hX-60,hy-100,hX-100,hy-60,hX-R+2,hy-24);x.closePath();olf(x,o.hair,9);
    x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=4;x.beginPath();x.moveTo(hX-50,hy-120);x.quadraticCurveTo(hX,hy-140,hX+50,hy-122);x.stroke();}
  if(o.goggles){x.beginPath();x.rect(hx-R+2,hy-108,2*R-4,22);olf(x,'#3a3a44',6);rr(x,hX-96,hy-128,192,58,26);olf(x,'#bfe6f5',8);x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.ellipse(hX-50,hy-112,26,7,-.2,0,2*PI);x.fill();
    x.lineWidth=K(5);x.strokeStyle=PINK;x.beginPath();x.moveTo(hX,hy-128);x.lineTo(hX,hy-70);x.stroke();}
  const cap=o.cap,cc=o.capC;
  if(cap==='helmet'){x.beginPath();x.moveTo(hX-R-14,hy-44);x.bezierCurveTo(hX-R-6,hy-240,hX+R+6,hy-240,hX+R+14,hy-44);x.quadraticCurveTo(hX,hy-64,hX-R-14,hy-44);x.closePath();olf(x,cc,9);
    x.save();x.clip();x.strokeStyle='rgba(30,30,10,.3)';x.lineWidth=3;for(let i=-10;i<10;i++){x.beginPath();x.moveTo(hX+i*26,hy-230);x.lineTo(hX+i*26+90,hy-40);x.moveTo(hX+i*26+90,hy-230);x.lineTo(hX+i*26,hy-40);x.stroke();}
    x.fillStyle='rgba(0,0,0,.16)';x.beginPath();x.ellipse(hX+80,hy-120,70,100,0,0,2*PI);x.fill();x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.ellipse(hX-60,hy-170,30,14,-.4,0,2*PI);x.fill();x.restore();
    x.beginPath();x.rect(hX-R-4,hy-92,2*R+8,18);olf(x,dk(cc,.85),5);x.lineWidth=K(6);x.strokeStyle=PINK;for(const s2 of[-1,1]){x.beginPath();x.moveTo(hX+s2*(R-8),hy-50);x.quadraticCurveTo(hX+s2*(R-22),hy+70,hX+s2*40,hy+R*.86);x.stroke();}}
  if(cap==='nurse'){x.beginPath();x.moveTo(hX-70,hy-112);x.lineTo(hX+70,hy-112);x.lineTo(hX+52,hy-176);x.quadraticCurveTo(hX,hy-190,hX-52,hy-176);x.closePath();olf(x,'#ffffff',7);x.fillStyle='#e53935';x.fillRect(hX-6,hy-170,12,40);x.fillRect(hX-20,hy-156,40,12);
    x.strokeStyle='rgba(0,0,0,.15)';x.lineWidth=3;x.beginPath();x.moveTo(hX-60,hy-124);x.lineTo(hX+60,hy-124);x.stroke();}
  if(cap==='pilot'){x.beginPath();x.moveTo(hX-R-2,hy-74);x.lineTo(hX-R-14,hy-140);x.quadraticCurveTo(hX,hy-170,hX+R+14,hy-140);x.lineTo(hX+R+2,hy-74);x.closePath();olf(x,'#1f2a44',9);
    x.beginPath();x.rect(hX-R,hy-98,2*R,28);olf(x,'#111522',6);x.lineWidth=4;x.strokeStyle='#e8c14a';x.beginPath();x.moveTo(hX-R+6,hy-84);x.lineTo(hX+R-6,hy-84);x.stroke();
    x.beginPath();x.moveTo(hX-R*.92,hy-70);x.quadraticCurveTo(hX,hy-28,hX+R*.92,hy-70);x.closePath();olf(x,'#0d0f16',7);x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.ellipse(hX-40,hy-60,40,5,0,0,2*PI);x.fill();
    x.save();x.translate(hX,hy-118);x.beginPath();x.moveTo(-50,-2);x.quadraticCurveTo(-22,-18,-8,-4);x.lineTo(8,-4);x.quadraticCurveTo(22,-18,50,-2);x.quadraticCurveTo(26,8,8,6);x.lineTo(-8,6);x.quadraticCurveTo(-26,8,-50,-2);x.closePath();olf(x,'#e8c14a',3);x.beginPath();x.arc(0,0,9,0,2*PI);olf(x,'#e8c14a',3);x.restore();}
  if(cap==='police'){x.beginPath();x.moveTo(hX-R-6,hy-70);x.lineTo(hX-R+20,hy-150);x.quadraticCurveTo(hX,hy-185,hX+R-20,hy-150);x.lineTo(hX+R+6,hy-70);x.closePath();olf(x,cc||'#1c2a4a',9);
    x.beginPath();x.rect(hX-R-4,hy-92,2*R+8,30);olf(x,'#111522',7);dash(x,[hX-R+4,hy-77,hX+R-4,hy-77],'#e8c14a',3);x.beginPath();x.ellipse(hX,hy-62,R*.9,22,0,0,PI);olf(x,'#0d0f16',7);
    x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.ellipse(hX-40,hy-58,40,5,0,0,2*PI);x.fill();
    x.beginPath();for(let i=0;i<10;i++){const r=i%2?9:20,a=i*PI/5-PI/2;x.lineTo(hX+Math.cos(a)*r,hy-130+Math.sin(a)*r);}x.closePath();olf(x,'#e8c14a',4);}
  if(cap==='baker'){blob(x,[[hX-84,hy-138,52],[hX-20,hy-164,66],[hX+62,hy-150,62],[hX+104,hy-124,42]],cc,9);x.strokeStyle='rgba(60,30,10,.22)';x.lineWidth=4;for(const[a,b]of[[-50,-64],[0,-4],[52,66]]){x.beginPath();x.moveTo(hX+a,hy-104);x.quadraticCurveTo(hX+b,hy-140,hX+b*1.1,hy-176);x.stroke();}rr(x,hX-R+6,hy-114,2*R-12,42,14);olf(x,dk(cc,.93),9);}   // floppy baker's cap
  if(cap==='headset'){const hc=cc||'#2a2c33';x.lineWidth=K(9)+16;x.strokeStyle=PINK;x.beginPath();x.arc(hX,hy-16,R+12,PI*1.06,PI*1.94);x.stroke();x.lineWidth=16;x.strokeStyle=hc;x.stroke();
    for(const s2 of[-1,1]){rr(x,hX+s2*(R+8)-24,hy-50,48,78,20);olf(x,hc,8);rr(x,hX+s2*(R+8)-14,hy-38,28,54,12);olf(x,'#e8394a',5);}
    x.lineWidth=K(9)+10;x.strokeStyle=PINK;x.beginPath();x.moveTo(hX+R+2,hy+14);x.quadraticCurveTo(hX+R-6,hy+92,hX+58,hy+100);x.stroke();x.lineWidth=10;x.strokeStyle=hc;x.stroke();rr(x,hX+34,hy+86,30,26,10);olf(x,'#3a3d44',6);}   // radio headset: band, red ear pads, boom mic
  if(cap==='tophat'){x.beginPath();x.ellipse(hX,hy-88,R*1.22,24,0,0,2*PI);olf(x,dk(cc||'#1d1a22',.85),8);rr(x,hX-R*.78,hy-262,R*1.56,178,10);olf(x,cc||'#1d1a22',9);
    x.save();x.clip();x.fillStyle='rgba(255,255,255,.12)';x.fillRect(hX-R*.6,hy-262,26,178);x.restore();rr(x,hX-R*.78,hy-128,R*1.56,30,4);olf(x,'#f2b84b',5);x.beginPath();x.ellipse(hX,hy-262,R*.78,14,0,0,2*PI);olf(x,dk(cc||'#1d1a22',1.25),6);}   // tall top hat with a gold band
  if(cap==='crown'){x.beginPath();x.moveTo(hX-R*.82,hy-90);x.lineTo(hX-R*.95,hy-200);x.lineTo(hX-R*.48,hy-140);x.lineTo(hX,hy-222);x.lineTo(hX+R*.48,hy-140);x.lineTo(hX+R*.95,hy-200);x.lineTo(hX+R*.82,hy-90);x.closePath();olf(x,'#ffc928',9);
    x.save();x.clip();x.fillStyle='rgba(160,90,0,.25)';x.fillRect(hX+R*.3,hy-230,140,150);x.restore();rr(x,hX-R*.86,hy-116,R*1.72,30,8);olf(x,'#f2a81e',6);for(const[dx,c]of[[-R*.5,'#7fd3f0'],[0,'#e53935'],[R*.5,'#7fd3f0']]){x.beginPath();x.arc(hX+dx,hy-101,10,0,2*PI);olf(x,c,4);}
    for(const dx of[-R*.95,0,R*.95]){x.beginPath();x.arc(hX+dx,hy-(dx?204:226),13,0,2*PI);olf(x,'#bdf0ff',4);}}   // gold crown with ice-blue gems
  if(cap==='turban'){blob(x,[[hX-60,hy-110,62],[hX,hy-140,74],[hX+60,hy-110,62]],cc||'#f2a81e',9);x.strokeStyle='rgba(120,60,0,.35)';x.lineWidth=6;for(const k of[0,1,2]){x.beginPath();x.moveTo(hX-R+10,hy-80-k*34);x.quadraticCurveTo(hX,hy-120-k*40,hX+R-6,hy-150-k*20);x.stroke();}
    x.beginPath();x.arc(hX,hy-128,14,0,2*PI);olf(x,'#e53935',4);}   // wrapped turban with a jewel
  if(cap==='heathood'){const hc=cc||'#c9cfd6';x.beginPath();x.moveTo(hX-R-26,hy+150);x.lineTo(hX-R-26,hy-30);x.bezierCurveTo(hX-R-26,hy-R-90,hX+R+26,hy-R-90,hX+R+26,hy-30);x.lineTo(hX+R+26,hy+150);x.quadraticCurveTo(hX,hy+200,hX-R-26,hy+150);x.closePath();x.moveTo(hX+R-10,hy+4);x.ellipse(hX,hy+4,R-10,R-16,0,0,2*PI,true);x.fillStyle=hc;x.fill('evenodd');x.lineWidth=K(9);x.strokeStyle=PINK;x.stroke();
    x.save();x.clip('evenodd');x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.ellipse(hX-R+4,hy-60,18,90,-.2,0,2*PI);x.fill();x.fillStyle='rgba(40,50,60,.18)';x.beginPath();x.ellipse(hX+R+10,hy,30,140,0,0,2*PI);x.fill();x.restore();
    rr(x,hX-R+10,hy-R-62,2*R-20,58,26);olf(x,'#f2b81e',8);x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(hX-50,hy-R-44,40,8,-.1,0,2*PI);x.fill();for(const s2 of[-1,1]){x.beginPath();x.arc(hX+s2*(R-6),hy-R-34,11,0,2*PI);olf(x,'#8a949e',5);}}
  if(cap==='beret'){x.beginPath();x.ellipse(hX+10,hy-100,R*1.05,46,-.12,0,2*PI);olf(x,cc||'#b03a2e',9);x.beginPath();x.arc(hX+14,hy-150,9,0,2*PI);olf(x,cc||'#b03a2e',5);}
  if(cap==='mortar'){const mc=cc||'#1d1a22';x.beginPath();x.moveTo(hX-R+8,hy-78);x.bezierCurveTo(hX-R+10,hy-150,hX+R-10,hy-150,hX+R-8,hy-78);x.quadraticCurveTo(hX,hy-92,hX-R+8,hy-78);x.closePath();olf(x,mc,9);
    x.beginPath();x.moveTo(hX-R*1.32,hy-150);x.lineTo(hX-6,hy-196);x.lineTo(hX+R*1.32,hy-158);x.lineTo(hX+10,hy-114);x.closePath();olf(x,mc,9);x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.moveTo(hX-R*1.2,hy-150);x.lineTo(hX-6,hy-190);x.lineTo(hX+20,hy-182);x.lineTo(hX-R*.9,hy-140);x.closePath();x.fill();
    const tc=o.tassel||'#ffc61a';x.lineWidth=K(5)+5;x.strokeStyle=PINK;const tl=()=>{x.beginPath();x.moveTo(hX+2,hy-156);x.quadraticCurveTo(hX+R*.9,hy-170,hX+R*1.18,hy-150);x.lineTo(hX+R*1.2,hy-90);x.stroke();};tl();x.lineWidth=5;x.strokeStyle=tc;tl();
    x.beginPath();x.arc(hX+2,hy-156,10,0,2*PI);olf(x,tc,4);x.beginPath();x.moveTo(hX+R*1.2-12,hy-96);x.lineTo(hX+R*1.2+12,hy-96);x.lineTo(hX+R*1.2+16,hy-44);x.lineTo(hX+R*1.2-16,hy-44);x.closePath();olf(x,tc,5);x.strokeStyle='rgba(120,70,0,.5)';x.lineWidth=2.5;for(const d of[-8,0,8]){x.beginPath();x.moveTo(hX+R*1.2+d*.8,hy-90);x.lineTo(hX+R*1.2+d,hy-48);x.stroke();}}   // graduation mortarboard, gold tassel over the right side
  if(cap==='chef'){blob(x,[[hX-70,hy-200,62],[hX,hy-232,72],[hX+70,hy-200,62],[hX-36,hy-150,56],[hX+36,hy-150,56]],'#ffffff',9);
    x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=4;for(const s of[-1,1]){x.beginPath();x.moveTo(hX+s*34,hy-110);x.quadraticCurveTo(hX+s*40,hy-170,hX+s*30,hy-210);x.stroke();}
    x.fillStyle='rgba(30,15,40,.08)';x.beginPath();x.ellipse(hX+70,hy-190,40,50,0,0,2*PI);x.fill();
    rr(x,hX-R+10,hy-122,2*R-20,60,10);olf(x,'#ffffff',9);x.strokeStyle='rgba(0,0,0,.15)';x.lineWidth=3;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(hX+i*30,hy-116);x.lineTo(hX+i*30,hy-68);x.stroke();}}
  if(cap==='fire'){const fc=cc||'#d8261e';x.beginPath();x.moveTo(hX-R*1.5,hy-46);x.quadraticCurveTo(hX-R*1.25,hy-100,hX,hy-102);x.quadraticCurveTo(hX+R*1.25,hy-100,hX+R*1.5,hy-46);x.quadraticCurveTo(hX+R*1.1,hy-72,hX,hy-74);x.quadraticCurveTo(hX-R*1.1,hy-72,hX-R*1.5,hy-46);x.closePath();olf(x,dk(fc,.8),8);
    x.beginPath();x.moveTo(hX-R+2,hy-86);x.bezierCurveTo(hX-R+4,hy-238,hX+R-4,hy-238,hX+R-2,hy-86);x.quadraticCurveTo(hX,hy-98,hX-R+2,hy-86);x.closePath();olf(x,fc,9);x.save();x.clip();x.fillStyle='rgba(0,0,0,.13)';x.beginPath();x.ellipse(hX+76,hy-130,58,92,0,0,2*PI);x.fill();x.restore();
    x.strokeStyle=dk(fc,.72);x.lineWidth=5;for(const a of[-1,1]){x.beginPath();x.moveTo(hX+a*96,hy-96);x.quadraticCurveTo(hX+a*70,hy-190,hX+a*14,hy-208);x.stroke();}rr(x,hX-13,hy-214,26,40,10);olf(x,dk(fc,.9),5);
    x.beginPath();x.moveTo(hX-44,hy-186);x.quadraticCurveTo(hX,hy-206,hX+44,hy-186);x.lineTo(hX+38,hy-112);x.quadraticCurveTo(hX,hy-92,hX-38,hy-112);x.closePath();olf(x,o.shield||'#1d1a22',7);x.beginPath();x.arc(hX,hy-148,22,0,2*PI);olf(x,'#ffc61a',4);
    x.fillStyle='#d8261e';x.fillRect(hX-5,hy-164,10,32);x.fillRect(hX-16,hy-153,32,10);x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.ellipse(hX-62,hy-168,13,26,.5,0,2*PI);x.fill();}
  if(cap==='hard'){x.beginPath();x.ellipse(hX,hy-82,R*1.22,28,0,0,2*PI);olf(x,dk(cc,.9),8);x.beginPath();x.moveTo(hX-R+4,hy-86);x.bezierCurveTo(hX-R+6,hy-230,hX+R-6,hy-230,hX+R-4,hy-86);x.closePath();olf(x,cc,9);
    x.save();x.clip();x.fillStyle='rgba(0,0,0,.12)';x.beginPath();x.ellipse(hX+70,hy-120,60,90,0,0,2*PI);x.fill();x.restore();
    rr(x,hX-18,hy-198,36,112,14);olf(x,dk(cc,1.08),6);x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.ellipse(hX-70,hy-160,14,26,.5,0,2*PI);x.fill();
    x.beginPath();x.arc(hX+60,hy-128,16,0,2*PI);olf(x,'#2e6fd8',4);}
  if(cap==='captain'){x.beginPath();x.moveTo(hX-R+6,hy-80);x.lineTo(hX-R-28,hy-150);x.quadraticCurveTo(hX,hy-205,hX+R+28,hy-150);x.lineTo(hX+R-6,hy-80);x.closePath();olf(x,'#ffffff',9);
    x.beginPath();x.rect(hX-R+4,hy-104,2*R-8,30);olf(x,'#111522',7);x.beginPath();x.moveTo(hX-R*.95,hy-76);x.quadraticCurveTo(hX,hy-24,hX+R*.95,hy-76);x.closePath();olf(x,'#0d0f16',7);
    x.lineWidth=K(5);x.strokeStyle='#e8c14a';x.beginPath();x.moveTo(hX-R*.8,hy-66);x.quadraticCurveTo(hX,hy-30,hX+R*.8,hy-66);x.stroke();
    x.beginPath();x.ellipse(hX,hy-108,22,26,0,0,2*PI);olf(x,'#e8c14a',5);x.lineWidth=K(4);x.strokeStyle=PINK;x.beginPath();x.moveTo(hX,hy-124);x.lineTo(hX,hy-92);x.moveTo(hX-10,hy-98);x.quadraticCurveTo(hX,hy-88,hX+10,hy-98);x.moveTo(hX-8,hy-118);x.lineTo(hX+8,hy-118);x.stroke();}
  if(cap==='pith'){x.beginPath();x.moveTo(hX-R*.9,hy-84);x.bezierCurveTo(hX-R*.92,hy-200,hX-60,hy-236,hX,hy-238);x.bezierCurveTo(hX+60,hy-236,hX+R*.92,hy-200,hX+R*.9,hy-84);x.closePath();olf(x,cc,9);x.save();x.clip();x.fillStyle='rgba(120,70,30,.16)';x.fillRect(hX+44,hy-250,140,180);x.strokeStyle='rgba(90,55,20,.5)';x.lineWidth=4;for(const k of[-78,0,78]){x.beginPath();x.moveTo(hX,hy-238);x.quadraticCurveTo(hX+k,hy-200,hX+k*1.05,hy-84);x.stroke();}x.restore();
    rr(x,hX-14,hy-250,28,18,8);olf(x,dk(cc,.85),6);x.beginPath();x.moveTo(hX-R*.91,hy-120);x.quadraticCurveTo(hX,hy-142,hX+R*.91,hy-120);x.lineTo(hX+R*.92,hy-86);x.quadraticCurveTo(hX,hy-108,hX-R*.92,hy-86);x.closePath();olf(x,'#8a4a2a',6);
    x.beginPath();x.moveTo(hX-R*1.36,hy-52);x.quadraticCurveTo(hX-R*1.1,hy-104,hX,hy-110);x.quadraticCurveTo(hX+R*1.1,hy-104,hX+R*1.36,hy-52);x.quadraticCurveTo(hX,hy-92,hX-R*1.36,hy-52);x.closePath();olf(x,cc,9);
    x.beginPath();x.arc(hX,hy-122,24,0,2*PI);olf(x,'#9aa4ae',6);x.beginPath();x.arc(hX,hy-122,14,0,2*PI);olf(x,'#fff3a0',4);}   // sun helmet with a head lamp
  if(cap==='tricorn'){x.beginPath();x.moveTo(hX+52,hy-160);x.bezierCurveTo(hX+80,hy-262,hX+170,hy-280,hX+206,hy-226);x.bezierCurveTo(hX+170,hy-236,hX+130,hy-206,hX+92,hy-140);x.closePath();olf(x,'#f6ead2',7);x.lineWidth=4;x.strokeStyle='rgba(120,80,50,.55)';x.beginPath();x.moveTo(hX+78,hy-156);x.quadraticCurveTo(hX+110,hy-236,hX+188,hy-240);x.stroke();   // feather
    x.beginPath();x.moveTo(hX-R*.8,hy-96);x.bezierCurveTo(hX-R*.8,hy-236,hX+R*.8,hy-236,hX+R*.8,hy-96);x.closePath();olf(x,dk(cc,.8),9);
    x.beginPath();x.moveTo(hX-R*1.5,hy-92);x.quadraticCurveTo(hX-R*.95,hy-120,hX-R*.6,hy-176);x.quadraticCurveTo(hX,hy-214,hX+R*.6,hy-176);x.quadraticCurveTo(hX+R*.95,hy-120,hX+R*1.5,hy-92);x.quadraticCurveTo(hX+R*.8,hy-52,hX,hy-62);x.quadraticCurveTo(hX-R*.8,hy-52,hX-R*1.5,hy-92);x.closePath();olf(x,cc,9);
    x.lineWidth=7;x.strokeStyle='#e8c14a';x.beginPath();x.moveTo(hX-R*1.36,hy-95);x.quadraticCurveTo(hX-R*.88,hy-118,hX-R*.54,hy-166);x.quadraticCurveTo(hX,hy-200,hX+R*.54,hy-166);x.quadraticCurveTo(hX+R*.88,hy-118,hX+R*1.36,hy-95);x.stroke();
    x.save();x.translate(hX,hy-122);x.lineWidth=9;x.strokeStyle='#f6efe0';for(const s of[-1,1]){x.beginPath();x.moveTo(-34*s,2);x.lineTo(34*s,36);x.stroke();}x.beginPath();x.arc(0,-6,27,PI*.8,PI*2.2);x.lineTo(13,26);x.lineTo(-13,26);x.closePath();olf(x,'#f6efe0',5);x.fillStyle=PINK;for(const s of[-1,1]){x.beginPath();x.arc(s*10,-4,7,0,2*PI);x.fill();}x.fillRect(-2,8,4,6);x.restore();}
  if(cap==='bandana'){for(const[a,b]of[[44,26],[58,-12]]){x.beginPath();x.moveTo(hX+R-14,hy-58);x.lineTo(hX+R+a,hy-50+b);x.lineTo(hX+R+a-18,hy-24+b);x.closePath();olf(x,dk(cc,.85),7);}
    x.beginPath();x.moveTo(hX-R-4,hy-34);x.bezierCurveTo(hX-R-4,hy-190,hX+R+4,hy-190,hX+R+4,hy-34);x.quadraticCurveTo(hX,hy-92,hX-R-4,hy-34);x.closePath();olf(x,cc,9);x.save();x.clip();x.fillStyle='#fff';for(let i=0;i<5;i++)for(let j=0;j<3;j++){x.beginPath();x.arc(hX-104+i*50+(j%2)*25,hy-136+j*36,8,0,2*PI);x.fill();}x.fillStyle='rgba(60,0,10,.2)';x.fillRect(hX+52,hy-200,120,200);x.restore();
    x.lineWidth=K(5);x.strokeStyle=PINK;x.beginPath();x.moveTo(hX-R-2,hy-52);x.quadraticCurveTo(hX,hy-112,hX+R+2,hy-52);x.stroke();x.beginPath();x.arc(hX+R-2,hy-54,16,0,2*PI);olf(x,dk(cc,.9),7);}
  if(cap==='straw'){x.beginPath();x.ellipse(hX,hy-76,R*1.6,40,0,0,2*PI);olf(x,'#e8c66a',8);x.save();x.clip();x.strokeStyle='rgba(120,80,20,.3)';x.lineWidth=2;for(let i=-12;i<12;i++){x.beginPath();x.moveTo(hX+i*20,hy-120);x.lineTo(hX+i*20+30,hy-30);x.moveTo(hX+i*20+30,hy-120);x.lineTo(hX+i*20,hy-30);x.stroke();}x.restore();
    x.strokeStyle=PINK;x.lineWidth=K(4);for(let i=0;i<14;i++){const a=i/14*2*PI;x.beginPath();x.moveTo(hX+Math.cos(a)*R*1.6,hy-76+Math.sin(a)*40);x.lineTo(hX+Math.cos(a)*(R*1.6+8),hy-76+Math.sin(a)*44);x.stroke();}
    x.beginPath();x.moveTo(hX-R*.82,hy-80);x.bezierCurveTo(hX-R*.84,hy-210,hX+R*.84,hy-210,hX+R*.82,hy-80);x.closePath();olf(x,'#f0d27a',8);x.save();x.clip();x.strokeStyle='rgba(120,80,20,.28)';x.lineWidth=2;for(let yy=hy-200;yy<hy-80;yy+=12){x.beginPath();x.moveTo(hX-R,yy);x.lineTo(hX+R,yy+6);x.stroke();}
    x.fillStyle='rgba(0,0,0,.1)';x.fillRect(hX+40,hy-220,120,160);x.restore();x.beginPath();x.rect(hX-R*.83,hy-112,R*1.66,24);olf(x,'#c0392b',5);}
  if(cap==='ball'){const bd=turn>=0?1:-1;x.beginPath();x.moveTo(hX-R+2,hy-62);x.bezierCurveTo(hX-R+4,hy-215,hX+R-4,hy-215,hX+R-2,hy-62);x.closePath();olf(x,cc,9);
    x.save();x.clip();x.fillStyle='rgba(0,0,0,.12)';x.fillRect(hX+50,hy-220,120,170);x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=3;x.beginPath();x.moveTo(hX,hy-176);x.lineTo(hX,hy-62);x.moveTo(hX-70,hy-150);x.quadraticCurveTo(hX-40,hy-100,hX-50,hy-62);x.stroke();x.restore();
    x.beginPath();x.moveTo(hX-R+10,hy-66);x.quadraticCurveTo(hX+bd*40,hy-48,hX+bd*(R+70),hy-58);x.quadraticCurveTo(hX+bd*(R+60),hy-84,hX+R*.6*bd,hy-86);x.quadraticCurveTo(hX,hy-80,hX-R+10,hy-66);x.closePath();olf(x,dk(cc,.85),8);
    x.beginPath();x.arc(hX,hy-178,10,0,2*PI);olf(x,cc,5);x.beginPath();x.arc(hX-44,hy-120,22,0,2*PI);olf(x,'#ffffff',5);x.fillStyle=cc;x.font='bold 26px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('K',hX-44,hy-119);}
  if(cap==='bubble'){x.beginPath();x.arc(hx,hy-6,R*1.24,0,2*PI);x.fillStyle='rgba(190,225,255,.22)';x.fill();x.lineWidth=K(9);x.strokeStyle=PINK;x.stroke();x.lineWidth=6;x.strokeStyle='#d9dee4';x.beginPath();x.arc(hx,hy-6,R*1.24-6,0,2*PI);x.stroke();
    x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=10;x.beginPath();x.arc(hx,hy-6,R*1.05,PI*1.12,PI*1.4);x.stroke();x.lineWidth=6;x.beginPath();x.arc(hx,hy-6,R*1.05,PI*1.47,PI*1.55);x.stroke();}
  // emotion marks: '!' '?' anger vein, shock lines, flying sweat, shout lines (p.mark = name or list)
  const mk2=[].concat(p.mark||[]),age=p._bt||0,pop=age<.25?backOut(cl(age/.25)):1;
  for(const m of mk2){x.save();
    if(m==='!'||m==='?'){x.translate(hx+R*.75,hy-R-70);x.scale(pop,pop);x.rotate(.12);x.font='900 120px Anton, Impact, sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=K(16);x.strokeStyle=PINK;x.strokeText(m,0,0);x.fillStyle=m==='!'?'#ffd23a':'#ffffff';x.fillText(m,0,0);}
    else if(m==='vein'){x.translate(hx+R*.58,hy-R*.55);x.scale(pop*1.1,pop*1.1);x.lineWidth=K(7);x.strokeStyle='#e53935';x.lineCap='round';for(let i=0;i<4;i++){x.rotate(PI/2);x.beginPath();x.moveTo(6,-18);x.quadraticCurveTo(6,-6,18,-6);x.stroke();}}
    else if(m==='shock'){x.lineWidth=K(6);x.strokeStyle=PINK;x.lineCap='round';for(const s of[-1,1])for(let i=0;i<3;i++){const a=-PI/2+s*(.55+i*.32),r0=R+24+6*Math.sin((P._t||0)*30+i),r1=r0+34;x.beginPath();x.moveTo(hx+Math.cos(a)*r0,hy+Math.sin(a)*r0);x.lineTo(hx+Math.cos(a)*r1,hy+Math.sin(a)*r1);x.stroke();}}
    else if(m==='sweatfly'){for(let i=0;i<4;i++){const s=i%2?1:-1,ph2=((P._t||0)*1.8+i*.27)%1,a=-PI/2+s*(.7+i*.18),r=R+10+ph2*90;x.globalAlpha=1-ph2;x.save();x.translate(hx+Math.cos(a)*r,hy+Math.sin(a)*r);x.rotate(a+PI/2);x.beginPath();x.moveTo(0,-14);x.quadraticCurveTo(10,2,0,8);x.quadraticCurveTo(-10,2,0,-14);olf(x,'#8fd3ff',4);x.restore();}}
    else if(m==='lines'){const d=p.dir||1;x.lineWidth=K(6);x.strokeStyle=PINK;x.lineCap='round';for(let i=-1;i<=1;i++){const j=(P._t||0)*14%1,r0=40+j*30;x.beginPath();x.moveTo(ex+d*(48+r0),hy+70+i*30*(1+j*.4));x.lineTo(ex+d*(90+r0),hy+70+i*44*(1+j*.4));x.stroke();}}
    x.restore();}
  x.restore();
  // ---- arms in front (profile: only the near arm)
  for(const[s2,key,S]of armsList){if(prof&&pw>=.5&&key===backKey)continue;drawArm(s2,key,[S[0],S[1]+UY],prof&&key===backKey?pw:0);}
  x.restore();P.tex.needsUpdate=true;}
const PNUM=['armK','tilt','lean','bob','sq','mouth','smile','brows','smirk','turn','crouch','sit','sweat','tears','blush'];
function pmix(a,b,u){const r={...a,...b};for(const k2 of['hL','hR','look'])if(a[k2]&&b[k2])r[k2]=[lerp(a[k2][0],b[k2][0],u),lerp(a[k2][1],b[k2][1],u)];for(const k2 of PNUM)r[k2]=lerp(a[k2]||0,b[k2]||0,u);r.armK=lerp(a.armK||1,b.armK||1,u);for(const e of['eL','eR'])r[e]=a[e]&&b[e]?[lerp(a[e][0],b[e][0],u),lerp(a[e][1],b[e][1],u)]:(b[e]&&u>.6?b[e]:undefined);
  if(b.turn==null&&a.turn==null)delete r.turn;if(u<.5){r.eyes=a.eyes;r.mouthS=a.mouthS;r.brow=a.brow;}return r;}
// beats: [[time, poseName, extra], ...] -> eased blend between beats (.34 s), plus life: breathing, blinks, talking mouth, head bob, gaits, jump
const backOut=x2=>{const c1=1.6,c3=c1+1;return 1+c3*Math.pow(x2-1,3)+c1*Math.pow(x2-1,2);};
// Acting defaults (Dec 11): eyes move first, the head ~4 frames later, then the body; every pose holds at least 10 frames once it lands.
const ACT={head:4/30,body:6/30,dur:.34,hold:10/30};
// hands take longer for bigger moves (a full arm raise ~.6 s), ease in and out with a small overshoot, so they never snap
const HE=x=>{x=cl(x);return x*x*(3-2*x)+.08*Math.sin(PI*x)*x;};
const hdur=(a,b)=>{let m=ACT.dur;for(const k of['hL','hR'])if(a[k]&&b[k])m=Math.max(m,cl(.22+Math.hypot(b[k][0]-a[k][0],b[k][1]-a[k][1])/900,ACT.dur,.7));return m;};
const WNT=(h,k)=>h?1-ez(cl((Math.hypot(h[0]-(k==='hL'?222:378),h[1]-585)/255-.5)/.32)):0;   // how much a hand pose wants the 'held close in front' arm (from the pose target, so it never pops mid-move)
const mkp=bt=>({...POSE.hips,...POSE[bt[1]],...bt[2]});
function pbeats(beats){const r=beats.map(b=>[b[0],b[1],b[2]||{}]);for(let k=1;k<r.length;k++){const mn=r[k-1][0]+(k>1?ACT.body+hdur(mkp(r[k-2]),mkp(r[k-1])):0)+ACT.hold;if(r[k][0]<mn)r[k][0]=mn;}return r;}
// gait settings: walk and run mix smoothly; rate is steps (radians of leg phase) per second
const GAIT=G=>G.run?{rate:11.5*G.run,sw:62,lift:62,bob:16,lean:.11,tl:1.6,r:1}:{rate:7.4*(G.walk||1),sw:40,lift:30,bob:8,lean:.035,tl:1,r:0};
const gOf=q=>q&&(q.run||q.walk)?{run:q.run||0,walk:q.walk||0,d:q.dir||0}:null;
let PFROM=null;   // set by SHOTS during a camera glide: puppet -> {pose, t0, ph} from the previous shot, so poses blend across the join
function prun(P,t,beats,o={}){P._actJ=0;P._faint=0;beats=pbeats(beats);let i=0;while(i+1<beats.length&&t>=beats[i+1][0])i++;const b=beats[i],a=beats[Math.max(0,i-1)];P._t=t;
  const mk=bt=>({...POSE.hips,...POSE[bt[1]],...bt[2]});let p=mk(b);const P1=p;
  const FR=PFROM&&i===0?PFROM.get(P):null,t0=FR?FR.t0:b[0],pa=FR?FR.pose:(i>0?mk(a):null),dt=t-t0;
  const HD=pa?hdur(pa,p):0;
  if(pa&&dt<ACT.body+HD){const rb=cl((dt-ACT.body)/ACT.dur),ub=backOut(rb),rh=cl((dt-ACT.head)/ACT.dur),uh=backOut(rh);
    const r=pmix(pa,p,cl(ub,0,1.2)),q=pmix(pa,p,cl(uh,0,1.2));
    for(const k2 of['tilt','turn','mouth','smile','smirk','brows'])if(k2 in q)r[k2]=q[k2];   // the head follows the eyes, before the body
    r.eyes=p.eyes;r.brow=p.brow;r.mark=p.mark;r.mouthS=uh>.5?p.mouthS:pa.mouthS;   // eyes go first
    if(pa.look&&p.look){const e=ez(cl(dt/.1));r.look=[lerp(pa.look[0],p.look[0],e),lerp(pa.look[1],p.look[1],e)];}
    for(const k2 of['hL','hR']){const A=pa[k2],Bq=p[k2],dx=Bq[0]-A[0],dy=Bq[1]-A[1],d=Math.hypot(dx,dy)||1,x2=cl((dt-ACT.body)/cl(.22+d/900,ACT.dur,.7)),u2=HE(x2),arc=.22*d*Math.sin(PI*x2*x2*(3-2*x2));
      r[k2]=[A[0]+dx*u2+(k2==='hL'?-1:1)*arc*cl(Math.abs(dy)/(Math.abs(dx)+1)),A[1]+dy*u2-arc];(r._wn||(r._wn={}))[k2]=lerp(WNT(A,k2),WNT(Bq,k2),u2);}   // hands travel on an arc, ease in and out, overshoot a little and settle
    r.tilt=(r.tilt||0)+.05*Math.sin(PI*rh)*Math.sign((p.hR[0]-pa.hR[0])||1);p=r;p.sq=(p.sq||0)+.04*Math.sin(PI*rb);}
  const ph0=o.ph||0,br=Math.sin(t*2.4+ph0);p.bob=(p.bob||0)+br*3;p.sq=(p.sq||0)+br*.006;
  // idle life: slow weight shift (hip sway) and an occasional small head tilt
  p.lean=(p.lean||0)+.011*Math.sin(t*.85+ph0*1.7)+.005*Math.sin(t*2.1+ph0);p.tilt=(p.tilt||0)+.06*Math.pow(Math.sin(t*.55+ph0*2.3),7)+.012*Math.sin(t*1.3+ph0);
  if(p.prop&&!p.touch){const k2='h'+(p.propHand||'R'),pu=pa&&!pa.prop?ez(cl((dt-ACT.body)/.34)):1;p[k2]=[300+(p[k2][0]-300)*lerp(1,.8,pu),p[k2][1]];}   // held props stay close to the body
  p.hL=[p.hL[0],p.hL[1]+1.5*br];p.hR=[p.hR[0],p.hR[1]+1.5*br];   // hands settle: they ride the breath only, never drift
  // gaits: walk / run cycle (legs step with knees, arms swing opposite, body bobs twice per cycle)
  // gaits: walk / run cycle. Blends in and out over a quarter second (legs, arms, lean, bob), walk<->run mixes, phase never jumps.
  p._g=null;p._sa=null;p._pw=0;p._pd=0;p._nk=p._nk||0;
  {const G1=gOf(P1),G0=gOf(pa);let A=null,w=0,d=0;
    const sameDir=G0&&G1&&G0.d===G1.d;
    let wa=0;const AD=pa?cl(.25+Math.max(...['hL','hR'].map((k2,j)=>{const q=(G0?P1:pa)[k2];return q?Math.hypot(q[0]-(j?384:216),q[1]-770):0;}))/900,.45,.75):.45;   // arms blend slower than legs (a big arm move needs ~.45 s), so hands never snap into or out of a swing
    if(G1&&sameDir&&dt<.25){const u=ez(cl(dt/.25)),x=GAIT(G0),y=GAIT(G1);A={};for(const k2 in x)A[k2]=lerp(x[k2],y[k2],u);w=wa=1;d=G1.d;}
    else if(G1&&G0&&!sameDir&&dt<.4){const h=dt<.2;A=GAIT(h?G0:G1);w=wa=h?1-ez(dt/.2):ez((dt-.2)/.2);d=h?G0.d:G1.d;}
    else if(G1){A=GAIT(G1);w=G0?1:ez(cl(dt/.25));wa=G0?1:ez(cl(dt/AD));d=G1.d;}
    else if(G0&&dt<AD){A=GAIT(G0);w=1-ez(cl(dt/.25));wa=1-ez(cl(dt/AD));d=G0.d;}
    if(A&&(w>0||wa>0)){
      // leg phase is integrated beat by beat, so changing speed never makes the legs skip
      let ph=FR?FR.ph||0:0;for(let k=0;k<=i;k++){const Gk=gOf(mk(beats[k]));if(!Gk)continue;const e=k<i?beats[k+1][0]:t;ph+=GAIT(Gk).rate*Math.max(0,e-Math.max(beats[k][0],k===0&&FR?t0:-1e9));}
      if(!G1&&G0)ph+=A.rate*dt;   // gait fading out: legs keep stepping as they slow
      P._ph=ph;if(o.wph!=null)ph=o.wph;else ph+=ph0;
      p._g={ph,d,sw:(d?A.sw:0)*w,lift:A.lift*w,w};p._nk=Math.max(p._nk,wa);p.bob+=-A.bob*w*Math.abs(Math.cos(ph));
      p.lean=(p.lean||0)+(d?d*A.lean*w:0);p.tilt=(p.tilt||0)+.025*Math.sin(ph)*A.tl*w;
      if(d){p._pw=w;p._pd=d;}
      const hold=p.prop?(p.propHand||'R'):null;
      for(const[s,key]of[[-1,'hL'],[1,'hR']]){if(hold===key.slice(1)||p.noSwing)continue;const sf=-Math.sin(ph+(s>0?PI:0));   // arm swings against the leg on its side
        if(d){// side view: upper arm swings beside the body, the elbow always bends forward; angles from straight down, + = toward the way he faces
          const r=A.r,u=lerp(.42,.7,r)*sf+lerp(.05,.15,r),f=u+lerp(.28,1.15,r)+lerp(.3,0,r)*Math.max(0,sf)+lerp(0,.25,r)*sf;
          (p._sa||(p._sa={}))[key]={u,f,w:wa};}
        else{// facing camera: each arm stays on its own side and swings gently (never across the chest)
          const tgt=A.r?[300+s*92+s*sf*26,722-Math.max(0,sf)*30]:[300+s*84+s*sf*20,788-Math.abs(sf)*14];
          p[key]=[lerp(p[key][0],tgt[0],wa),lerp(p[key][1],tgt[1],wa)];}}}}
  p._bt=t-b[0];
  if(p.act){const bt=t-b[0],act=POSE[b[1]]&&POSE[b[1]].act||(b[2]&&b[2].act),dd=p.dir||-1;
    if(act==='scared'){const u=cl(bt/.35);p.lean=(p.lean||0)+dd*.13*Math.sin(u*PI/2)+.02*Math.sin(t*40)*(1-u*.5);p.crouch=(p.crouch||0)+30*Math.sin(cl(bt/.4)*PI);p.sq-= .06*Math.sin(cl(bt/.3)*PI);
      if(bt<.45){const h=Math.sin(cl(bt/.45)*PI)*.12;P._actJ=h;}p.hL=[p.hL[0]+6*Math.sin(t*38),p.hL[1]];p.hR=[p.hR[0]+6*Math.sin(t*41),p.hR[1]];}
    else if(act==='laugh'){const sh=Math.sin(t*22);p.crouch=(p.crouch||0)+12+5*sh;p.bob=(p.bob||0)+10*Math.abs(sh);p.hdrop=30+6*sh;p.tilt=(p.tilt||0)+.08+.05*Math.sin(t*11);p.lean=(p.lean||0)+.05;p.mouth=.75+.25*Math.abs(sh);p.sq+=.03*sh;}
    else if(act==='facepalm'){const u=cl(bt/.4);p.hdrop=26*u;p.tilt=(p.tilt||0)+.1*u;p.crouch=(p.crouch||0)+10*u;}
    else if(act==='shout'){const u=cl(bt/.25);p.lean=(p.lean||0)+(p.dir||1)*.1*u;p.sq-=.05*u;p.tilt=(p.tilt||0)+(p.dir||1)*.05+.025*Math.sin(t*36);p.bob=(p.bob||0)+3*Math.sin(t*44);}
    else if(act==='sneak'){p.crouch=(p.crouch||0)+58;p.lean=(p.lean||0)+(p.dir||1)*.06;}
    else if(act==='faint'){const u=cl((bt-.15)/.5),f=u<1?u*u:1;P._faint=f;if(bt<.15){p.tilt=(p.tilt||0)+.12*Math.sin(t*30);}}}
  if(p.clap){const c=Math.abs(Math.sin(t*9+ph0));p.hL=[p.hL[0]-c*34+6,p.hL[1]-c*8];p.hR=[p.hR[0]+c*34-6,p.hR[1]-c*8];}
  if(p.wave){p.hR=[p.hR[0]+Math.sin(t*12)*34,p.hR[1]+Math.abs(Math.cos(t*12))*-10];p.tilt=(p.tilt||0)+.05*Math.sin(t*6);}
  // jump: anticipation squash -> stretch up -> hang -> land squash
  let jh=0;const jb=b[2]&&b[2].jump?b:null;
  if(jb){const H=jb[2].jh||.45,TA=2*Math.sqrt(2*H/9.8),A0=.2,v0=Math.sqrt(2*9.8*H),dj=t-jb[0];
    if(dj>=0&&dj<A0){const v=ez(dj/A0);p._nk=Math.max(p._nk||0,v);p.crouch=(p.crouch||0)+50*Math.sin(v*PI/2);p.sq+=.12*v;p.hL=[p.hL[0]-20*v,p.hL[1]+30*v];p.hR=[p.hR[0]+20*v,p.hR[1]+30*v];}
    else if(dj>=A0&&dj<A0+TA){const tau=dj-A0,v=tau/TA;p._nk=1;jh=v0*tau-4.9*tau*tau;p.crouch=(p.crouch||0)+50*Math.max(0,1-v*6);p.sq+=-.13*Math.min(1,Math.abs(v0-9.8*tau)/v0)*(v<.5?1:.6);   // stretch with speed
      const up=ez(cl(v/.5))*(1-ez(cl((v-.42)/.58))),ao=1-ez(cl(v/.3));const ou=70*Math.sin(PI*up);p.hL=[lerp(p.hL[0]-20*ao,140,up)-ou,lerp(p.hL[1]+30*ao,430,up)];p.hR=[lerp(p.hR[0]+20*ao,460,up)+ou,lerp(p.hR[1]+30*ao,430,up)];
      p._g={ph:PI/2,d:0,sw:0,lift:22*Math.sin(v*PI),w:1};}
    else if(dj>=A0+TA&&dj<A0+TA+.3){const dl=dj-A0-TA,sqz=H>.3?1:.6;p._nk=Math.max(p._nk||0,1-ez(dl/.3));p.crouch=(p.crouch||0)+44*sqz*Math.pow(1-cl(dl/.2),2);p.sq+=.16*sqz*Math.pow(1-cl(dl/.1),2)-.03*sqz*Math.sin(cl((dl-.1)/.1)*PI);}}   // land: squash ~3 frames, settle 2-3 frames
  const sc=P.g.scale.y||1;P.g.position.y+=jh*sc;P._jh=jh;P.sh.position.y=.015-jh;const ss=1-cl(jh/1.2)*.6;P.sh.scale.set(ss,.42*ss,1);P.sh.material.opacity=.25*ss;
  if(o.talk){const m=.5+.5*Math.sin(t*15)*Math.sin(t*6.3+1);p.mouth=Math.max(p.mouth||0,m*.85);p.tilt=(p.tilt||0)+.035*Math.sin(t*4.2);p.bob+=Math.abs(Math.sin(t*7))*-5;
    const bt=Math.max(0,Math.sin(t*5.2+ph0))**3*14;if(p.hR[0]>300&&!p._g)p.hR=[p.hR[0]+bt*.4,p.hR[1]-bt];}
  const bk=(t+ph0*.7)%3.4;p.blink=bk<.12;
  // outline weight that reads at phone size: thicker ink when the puppet is small on screen
  P.g.position.y+=(P._actJ||0)*sc;{const f=P._faint||0,th=f*1.5,fd=(p.dir||1)*(P.pl.scale.x<0?-1:1);P.pl.rotation.set(-f*.3,0,-fd*th);P.pl.position.set(fd*Math.sin(th)*P.HT/2,P.HT/2*Math.cos(th)+f*.15,0);if(f>0){P.sh.scale.set(1+f*1.5,.42,1);P.sh.position.x=fd*f*P.HT*.4;}else P.sh.position.x=0;}   // faint: topple sideways in the picture plane, land flat
  if(P.lwFix)LW=P.lwFix;else if(typeof camera!=='undefined'){const d=camera.position.distanceTo(P.g.position)||1,sh=P.HT*sc/(2*d*Math.tan(camera.fov*PI/360))*1920,tgt=6.5+3*cl(sh/1500);LW=cl(tgt*1200/Math.max(sh,1)/9.5,.8,2.1);}
  {const wn=p._wn||{},g=1-cl(p._nk||0);p._wn={hL:(wn.hL??WNT(P1.hL,'hL'))*g,hR:(wn.hR??WNT(P1.hR,'hR'))*g};}
  {const q={};for(const k2 in p)if(k2[0]!=='_')q[k2]=p[k2];P._pose=q;}pdraw(P,p);LW=1;return p;}
// ---- background extras: frames baked once at half size, then only textures swap (no per-frame redraw)
// const E=pupExtra(OUTFIT.police);  pext(E,t,x0,z0,x1,z1,{sp:.9,t0:0,loop:1})  walks a path (faces its direction);  pidle(E,t,x,z,{ph}) stands
function pupExtra(o,opt={}){const oo={...(typeof o==='string'?OUTFIT[o]:o)};delete oo.prop;const P=pup(oo),NF=opt.frames||8,fr=[];P.lwFix=opt.lw||1.9;
  const bake=(beats,t,wph)=>{prun(P,t,beats,{wph});const c=document.createElement('canvas');c.width=P.W/2;c.height=P.H/2;c.getContext('2d').drawImage(P.c,0,0,c.width,c.height);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;return tx;};
  for(let i=0;i<NF;i++)fr.push(bake([[0,'down',{walk:1,dir:1,eyes:'open',smile:.5}]],0,i/NF*2*PI));
  const idle=[bake([[0,'down',{eyes:'open',smile:.5}]],0),bake([[0,'hips',{eyes:'open',smile:.6}]],1.3),bake([[0,'down',{eyes:'closed',smile:.5}]],2)];
  P.c.width=P.c.height=1;P.tex.dispose();P.frames=fr;P.idleF=idle;P.extra=1;P.pl.material.map=fr[0];P.g.visible=false;return P;}
function pext(P,t,x0,z0,x1,z1,o={}){const sp=o.sp||.9,L=Math.hypot(x1-x0,z1-z0)||1,d=Math.max(0,t-(o.t0||0))*sp;let u=d/L;u=o.loop===false?Math.min(u,1):u%1;
  const x=lerp(x0,x1,u),z=lerp(z0,z1,u);pput(P,x,z,{s:o.s});const cr=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0),fl=((x1-x0)*cr.x+(z1-z0)*cr.z)<0;P.pl.scale.x=fl?-1:1;
  const f=P.frames[Math.floor((d*13/(2*PI))*P.frames.length)%P.frames.length];if(P.pl.material.map!==f){P.pl.material.map=f;P.pl.material.needsUpdate=true;}P.sh.position.y=.015;}
function pidle(P,t,x,z,o={}){pput(P,x,z,o);const ph=o.ph||0,k2=(t+ph)%5.2,f=k2<.14?P.idleF[2]:(Math.floor((t+ph)/2.6)%2?P.idleF[1]:P.idleF[0]);if(P.pl.material.map!==f){P.pl.material.map=f;P.pl.material.needsUpdate=true;}}
// ---- dog: side-view cartoon dog.  const D=pdog({col:'#c98a4a',spot:'#7a4a24'}); pput(D,x,z,{flip}); pdrun(D,t,{walk:1|0,sit,bark})
function pdog(o={}){const W=600,H=400,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const g=G(scene),HT=o.h||.62,pl=add(g,new THREE.PlaneGeometry(HT*W/H,HT),new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.35,side:THREE.DoubleSide}),[0,HT/2,0]);pl.castShadow=false;
  const sh=add(g,new THREE.CircleGeometry(.4,24),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false}),[0,.015,0]);sh.rotation.x=-PI/2;sh.scale.set(1,.3,1);
  return{o:{col:'#c98a4a',spot:'#7a4a24',ear:'#6a3a1a',collar:'#e53935',...o},g,pl,sh,c,x,tex,HT,W,H};}
function pdrun(D,t,o={}){const{x,o:c}=D;x.clearRect(0,0,D.W,D.H);x.save();x.lineCap='round';x.lineJoin='round';const ph=t*(o.walk?11*o.walk:0),bob=o.walk?-Math.abs(Math.sin(ph))*8:Math.sin(t*2.2)*2,sit=o.sit?1:0,ink=PINK;
  // legs (far pair darker, near pair in front), body, head
  const leg=(hx,hy,ph2,dark)=>{const sw=o.walk?Math.sin(ph2)*26:0,lift=o.walk?Math.max(0,Math.cos(ph2))*16:0,kx=hx+sw*.5,ky=hy+48-lift*.5,fx=hx+sw,fy=356-lift;x.lineWidth=K(26);x.strokeStyle=ink;x.beginPath();x.moveTo(hx,hy);x.lineTo(kx,ky);x.lineTo(fx,fy);x.stroke();x.lineWidth=16;x.strokeStyle=dark?dk(c.col,.72):c.col;x.stroke();
    x.beginPath();x.ellipse(fx+8,fy+4,17,10,0,0,2*PI);olf(x,dark?dk(c.col,.72):'#f4ead8',6);};
  x.translate(0,bob);
  leg(206,252+sit*30,ph+PI,1);leg(392,246,ph,1);
  // tail
  const wag=Math.sin(t*(o.walk?14:9))*.5;x.save();x.translate(176,212);x.rotate(-.9+wag);x.lineWidth=K(26);x.strokeStyle=ink;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(-30,-40,-12,-80);x.stroke();x.lineWidth=15;x.strokeStyle=c.col;x.stroke();x.restore();
  x.save();if(sit){x.translate(190,250);x.rotate(-.35);x.translate(-190,-250);}
  x.beginPath();x.ellipse(290,222,128,62,0,0,2*PI);olf(x,c.col,10);x.save();x.clip();x.fillStyle=c.spot;x.beginPath();x.ellipse(250,190,46,32,.3,0,2*PI);x.fill();x.fillStyle='rgba(30,15,40,.15)';x.fillRect(160,248,280,60);x.fillStyle='#f4ead8';x.beginPath();x.ellipse(330,268,70,26,0,0,2*PI);x.fill();x.restore();
  x.beginPath();x.ellipse(290,222,128,62,0,0,2*PI);x.lineWidth=K(10);x.strokeStyle=ink;x.stroke();x.restore();
  leg(230,262,ph,0);leg(376,256,ph+PI,0);
  // head
  const hx=418,hy=150-(o.bark?6*Math.abs(Math.sin(t*16)):0);x.save();x.translate(hx,hy);x.rotate(o.bark?-.12:Math.sin(t*1.7)*.05);
  x.beginPath();x.ellipse(-6,10,46,40,0,0,2*PI);olf(x,c.col,9);   // neck
  x.beginPath();x.arc(0,-20,56,0,2*PI);olf(x,c.col,10);x.beginPath();x.ellipse(58,0,40,28,0,0,2*PI);olf(x,'#f4ead8',8);
  x.beginPath();x.ellipse(94,-10,14,11,0,0,2*PI);olf(x,'#1a1210',5);x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.arc(90,-14,4,0,2*PI);x.fill();
  const mo=o.bark?.5+.5*Math.abs(Math.sin(t*16)):0;if(mo>.1){x.beginPath();x.moveTo(44,16);x.quadraticCurveTo(70,24+mo*20,92,14);x.lineTo(44,16);olf(x,'#7a1f1f',5);}else{x.lineWidth=K(5);x.strokeStyle=ink;x.beginPath();x.moveTo(60,18);x.quadraticCurveTo(74,26,88,16);x.stroke();}
  if(o.tongue&&!o.bark){x.beginPath();x.ellipse(66,34,10,16,.2,0,2*PI);olf(x,'#e5646b',4);}
  x.fillStyle=ink;x.beginPath();x.ellipse(20,-34,9,12,0,0,2*PI);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(23,-38,3,0,2*PI);x.fill();
  x.save();x.translate(-26,-56);x.rotate(.5+Math.sin(t*(o.walk?11:3))*.12);x.beginPath();x.ellipse(-6,40,22,46,0,0,2*PI);olf(x,c.ear,8);x.restore();
  x.beginPath();x.moveTo(-40,30);x.quadraticCurveTo(0,50,32,30);x.lineWidth=K(20);x.strokeStyle=ink;x.stroke();x.lineWidth=12;x.strokeStyle=c.collar;x.stroke();x.beginPath();x.arc(0,48,9,0,2*PI);olf(x,'#e8c14a',4);
  x.restore();x.restore();D.tex.needsUpdate=true;}
// stand in the world at (x,z), turned to face the camera (billboard), optional flip
function pput(P,x,z,o={}){P.g.visible=true;P.g.position.set(x,o.y||0,z);P.g.rotation.y=Math.atan2(camera.position.x-x,camera.position.z-z)+(o.yaw||0);P.pl.scale.x=o.flip?-1:1;P.g.scale.setScalar(o.s||1);}
// world position of a hand (for props held by a puppet)
function phand(P,side,out=new THREE.Vector3()){const h=P['hand'+side];if(!h)return out.copy(P.g.position);const u=(h[0]/P.W-.5)*(P.pl.scale.x),v=1-h[1]/P.H;P.pl.updateMatrixWorld(true);return out.set(u*P.HT*P.W/P.H,(v-.5)*P.HT,.01).applyMatrix4(P.pl.matrixWorld);}

// ===== FLOOD WORLD (helper A): Dutch polder, 1672. Exposes W_MILL, W_mood, W_FLOOD, W_BREACH, W_tick, W_SPOTS, W_hgt, W_GROUPS
var W_MILL,W_mood,W_FLOOD,W_BREACH,W_tick,W_SPOTS,W_hgt,W_GROUPS;
{
const s0=seed;seed=1672;
// ---------- textures
const sp=(x,w,h,n,cols,r0,r1,a0,a1)=>{for(let i=0;i<n;i++){x.fillStyle=cols[Math.floor(rnd()*cols.length)];x.globalAlpha=a0+rnd()*(a1-a0);x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(r0,r1),R(r0,r1)*.7,rnd()*3,0,7);x.fill();}x.globalAlpha=1;};
const rp=(t,a,b)=>{const c=t.clone();c.wrapS=c.wrapT=THREE.RepeatWrapping;c.repeat.set(a,b);c.needsUpdate=true;return c;};
const hg=(c1,c2,frame)=>(x,w,h)=>{x.fillStyle=frame||'#f4f1e8';x.fillRect(0,0,w,h);const m=6;x.fillStyle=c1;x.fillRect(m,m,w-2*m,h-2*m);x.fillStyle=c2;x.beginPath();x.moveTo(m,m);x.lineTo(w-m,m);x.lineTo(w/2,h/2);x.closePath();x.fill();x.beginPath();x.moveTo(m,h-m);x.lineTo(w-m,h-m);x.lineTo(w/2,h/2);x.closePath();x.fill();x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=3;x.strokeRect(m,m,w-2*m,h-2*m);};
const TXW={
 grass:ctex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);sp(x,w,h,90,['#dfe8b8','#c2d690','#eef2cf'],20,60,.15,.35);for(let i=0;i<2600;i++){x.strokeStyle=['rgba(90,130,40,.35)','rgba(240,250,190,.4)','rgba(60,100,30,.3)'][i%3];x.lineWidth=1.5;const a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+R(-4,4),b-R(5,14));x.stroke();}},[1,1]),
 brick:ctex(512,512,(x,w,h)=>{x.fillStyle='#e8d8c2';x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let q=-1;q<9;q++){const v=R(.84,1.08);x.fillStyle=`rgb(${206*v},${96*v},${56*v})`;x.fillRect(q*64+(r%2)*32+2,r*32+2,60,27);}},[1,1]),
 wood:ctex(256,256,(x,w,h)=>{x.fillStyle='#8a5c36';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle=`rgba(50,28,12,${R(.1,.3)})`;x.fillRect(0,rnd()*h,w,R(1,3));}for(let i=0;i<4;i++){x.fillStyle='rgba(35,18,8,.7)';x.fillRect(0,i*64,w,4);}},[1,1]),
 leaf:ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);sp(x,w,h,200,['#b9d48a','#8fb85c'],5,12,.3,.6);sp(x,w,h,200,['#f7ffdc'],3,8,.3,.7);sp(x,w,h,90,['#5f8a3c'],4,9,.25,.5);},[3,3]),
 thatch:ctex(256,256,(x,w,h)=>{x.fillStyle='#c79a4e';x.fillRect(0,0,w,h);for(let i=0;i<1400;i++){x.strokeStyle=['rgba(120,80,30,.5)','rgba(240,205,130,.55)','rgba(90,60,25,.4)'][i%3];x.lineWidth=R(1,2.2);const a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+R(-2,2),b+R(10,22));x.stroke();}for(let r=0;r<4;r++){x.fillStyle='rgba(80,50,20,.25)';x.fillRect(0,r*64+60,w,4);}},[1,1]),
 pan:ctex(256,256,(x,w,h)=>{x.fillStyle='#7a2e14';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=0;q<8;q++){const v=R(.88,1.1),g=x.createLinearGradient(q*32,0,q*32+32,0);g.addColorStop(0,`rgb(${170*v},${62*v},${30*v})`);g.addColorStop(.45,`rgb(${236*v},${118*v},${58*v})`);g.addColorStop(1,`rgb(${150*v},${52*v},${26*v})`);x.fillStyle=g;x.beginPath();x.roundRect(q*32+1,r*32,30,30,[0,0,12,12]);x.fill();}},[1,1]),
 slate:ctex(256,256,(x,w,h)=>{x.fillStyle='#3e4856';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=-1;q<9;q++){const v=R(.85,1.15);x.fillStyle=`rgb(${84*v},${96*v},${116*v})`;x.beginPath();x.roundRect(q*32+(r%2)*16+1,r*32,30,30,[0,0,9,9]);x.fill();}},[1,1]),
 shingle:ctex(256,256,(x,w,h)=>{x.fillStyle='#3b2a1e';x.fillRect(0,0,w,h);for(let r=0;r<12;r++)for(let q=-1;q<12;q++){const v=R(.8,1.2);x.fillStyle=`rgb(${92*v},${66*v},${46*v})`;x.beginPath();x.roundRect(q*22+(r%2)*11+1,r*22,20,21,[0,0,6,6]);x.fill();}},[1,1]),
 plank:ctex(256,256,(x,w,h)=>{x.fillStyle='#1f5a3c';x.fillRect(0,0,w,h);for(let q=0;q<8;q++){const v=R(.9,1.12);x.fillStyle=`rgb(${34*v},${98*v},${64*v})`;x.fillRect(q*32+1,0,30,h);x.fillStyle='rgba(10,30,18,.6)';x.fillRect(q*32,0,2,h);}for(let i=0;i<40;i++){x.fillStyle=`rgba(255,255,255,${R(.02,.06)})`;x.fillRect(rnd()*w,0,R(1,3),h);}},[1,1]),
 stone:ctex(256,256,(x,w,h)=>{x.fillStyle='#d8ccb6';x.fillRect(0,0,w,h);for(let a=0;a<4;a++)for(let b=0;b<4;b++){const v=R(.92,1.06);x.fillStyle=`rgb(${226*v},${215*v},${194*v})`;x.fillRect(a*64+2,b*64+2,60,60);}sp(x,w,h,200,['#9a8c76','#f2ead8'],1,3,.2,.5);},[1,1]),
 win:ctex(128,160,(x,w,h)=>{x.fillStyle='#fbf8f0';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#9cc6e6');g.addColorStop(.5,'#3e6088');g.addColorStop(1,'#2a3e5a');x.fillStyle=g;x.fillRect(12,12,104,136);x.fillStyle='#fbf8f0';x.fillRect(59,8,10,144);for(const y of[54,100])x.fillRect(8,y,112,7);x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(16,16);x.lineTo(46,16);x.lineTo(16,60);x.fill();}),
 shutG:ctex(64,128,hg('#2b7a48','#f4f1e8')),shutR:ctex(64,128,hg('#c8302a','#f4f1e8')),doorR:ctex(128,200,hg('#c8302a','#f4f1e8','#f4f1e8')),doorG:ctex(128,200,hg('#2b7a48','#f4f1e8','#f4f1e8')),
 arch:ctex(64,128,(x,w,h)=>{x.fillStyle='#e8dcc4';x.fillRect(0,0,w,h);x.fillStyle='#2a2a34';x.beginPath();x.moveTo(8,h-4);x.lineTo(8,28);x.arc(32,28,24,PI,0);x.lineTo(56,h-4);x.fill();x.fillStyle='#4a5a74';x.fillRect(30,24,4,h-28);}),
 canvas:ctex(128,256,(x,w,h)=>{x.fillStyle='#f3e8d0';x.fillRect(0,0,w,h);for(let i=0;i<10;i++){x.fillStyle='rgba(150,120,80,.18)';x.fillRect(0,i*26,w,2);}for(let i=0;i<5;i++){x.fillStyle='rgba(150,120,80,.12)';x.fillRect(i*26,0,2,h);}}),
 foam:ctex(256,256,(x,w,h)=>{x.fillStyle='#a9dcef';x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.strokeStyle=`rgba(255,255,255,${R(.35,.95)})`;x.lineWidth=R(1.5,6);const a=rnd()*w,b=rnd()*h,l=R(20,90);x.beginPath();x.moveTo(a,b);x.bezierCurveTo(a+l*.3,b+R(-6,6),a+l*.7,b+R(-6,6),a+l,b);x.stroke();}sp(x,w,h,140,['#ffffff'],3,9,.5,.9);},[1,1]),
 ice:ctex(512,512,(x,w,h)=>{x.fillStyle='#dceef9';x.fillRect(0,0,w,h);sp(x,w,h,180,['#c2e0f4','#ffffff','#a9d2ee','#eaf6fd'],20,80,.35,.75);sp(x,w,h,900,['#ffffff'],1,3,.5,1);x.lineCap='round';for(let i=0;i<34;i++){let a=rnd()*w,b=rnd()*h,an=rnd()*7;x.strokeStyle=`rgba(50,100,150,${R(.6,.95)})`;x.lineWidth=R(1.5,3.5);x.beginPath();x.moveTo(a,b);for(let j=0;j<9;j++){an+=R(-.7,.7);a+=Math.cos(an)*R(10,28);b+=Math.sin(an)*R(10,28);x.lineTo(a,b);}x.stroke();x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=1;x.stroke();}},[1,1]),
 puff:ctex(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.55,'rgba(250,253,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<9;i++){x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.arc(R(34,94),R(34,94),R(12,26),0,7);x.fill();}}),
};
TXW.foam.wrapS=TXW.foam.wrapT=THREE.RepeatWrapping;TXW.ice.wrapS=TXW.ice.wrapT=THREE.RepeatWrapping;TXW.grass.wrapS=TXW.grass.wrapT=THREE.RepeatWrapping;
// ripple normal map (tileable)
const NRM=(()=>{const N=128,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N);const oc=[[4,1],[8,.55],[16,.3],[32,.15]].map(([f,a])=>{const g=Array.from({length:f*f},()=>rnd());return(u,v)=>{const X=u*f,Y=v*f,i=Math.floor(X),j=Math.floor(Y),fx=ez(X-i),fy=ez(Y-j),Q=(p,q)=>g[((q%f+f)%f)*f+((p%f+f)%f)];return a*lerp(lerp(Q(i,j),Q(i+1,j),fx),lerp(Q(i,j+1),Q(i+1,j+1),fx),fy);};});const H=(u,v)=>oc.reduce((s,o)=>s+o(u,v),0);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/N,v=j/N,e=1/N,dx=(H(u+e,v)-H(u-e,v))/(2*e)*.07,dy=(H(u,v+e)-H(u,v-e))/(2*e)*.07,l=Math.hypot(dx,dy,1),o=(j*N+i)*4;im.data[o]=(-dx/l*.5+.5)*255;im.data[o+1]=(-dy/l*.5+.5)*255;im.data[o+2]=(1/l*.5+.5)*255;im.data[o+3]=255;}
 x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})();
// ---------- shared uniforms: water level for drowned-ground tint, frost
const WU={wl:{value:-10},fr:{value:0}};
const patchW=m=>{m.onBeforeCompile=s=>{s.uniforms.uWL=WU.wl;s.uniforms.uFR=WU.fr;
 s.vertexShader='varying vec3 vWq;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWq=(modelMatrix*wq).xyz;}');
 s.fragmentShader='uniform float uWL,uFR;varying vec3 vWq;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float dp=uWL-vWq.y;if(dp>0.&&vWq.x<-5.&&vWq.x>-111.)diffuseColor.rgb*=mix(vec3(1.),vec3(.38,.52,.42),smoothstep(0.,.25,dp));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.93,1.)*(.84+.2*diffuseColor.g),uFR*.72);}');};return m;};
// ---------- sky, clouds, far horizon (group follows the camera)
const FAR=G(scene);
const skyW=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,.3,1)},sc:{value:new THREE.Color()}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;uniform vec3 a,b,c,sd,sc;void main(){float y=d.y;vec3 q=mix(c,b,smoothstep(0.,.22,y));q=mix(q,a,smoothstep(.18,.75,y));float s=max(0.,dot(normalize(d),normalize(sd)));q+=sc*(pow(s,40.)*.5+pow(s,700.)*1.6+pow(s,6.)*.18);gl_FragColor=vec4(q,1.);}'});
FAR.add(new THREE.Mesh(new THREE.SphereGeometry(800,32,20),skyW));
const cloudT=[0,1,2].map(()=>ctex(512,256,(x,w,h)=>{const cs=[];for(let i=0;i<24;i++){const u=rnd();cs.push([60+u*390,190-Math.sin(u*PI)*R(0,95),R(24,58)*(.5+.6*Math.sin(u*PI))]);}
  x.save();x.beginPath();x.rect(0,0,w,218);x.clip();for(const[dy,col]of[[0,'#c3d3ee'],[-10,'#e6eefb'],[-20,'#ffffff']]){x.fillStyle=col;for(const[a,b,r]of cs){x.beginPath();x.arc(a+dy*.5,b+dy,r*(1+dy*.012),0,7);x.fill();}}x.restore();}));
const CLD=G(FAR),CLM=[];for(let i=0;i<24;i++){const a=i/24*2*PI+R(-.1,.1),r=R(430,640),mt=new THREE.MeshBasicMaterial({map:cloudT[i%3],transparent:true,depthWrite:false,fog:false});CLM.push(mt);const m=new THREE.Mesh(new THREE.PlaneGeometry(1,.5),mt);const s=R(120,250);m.scale.set(s,s,1);m.position.set(Math.sin(a)*r,R(60,220),Math.cos(a)*r);m.lookAt(0,20,0);CLD.add(m);}
const ringM=[new THREE.MeshBasicMaterial({color:0x8fb0b8,fog:false,side:THREE.DoubleSide}),new THREE.MeshBasicMaterial({color:0x6f9a6a,fog:false,side:THREE.DoubleSide})];
[[600,5,0,.9],[470,8,1,2.2]].forEach(([r,hh,i,bm])=>{const n=360,pos=[],ix=[],p1=R(0,6),p2=R(0,6);for(let j=0;j<=n;j++){const a=j/n*2*PI,y=hh*(.35+.25*Math.sin(a*9+p1)+.4*Math.pow(Math.abs(Math.sin(a*61+p2)),.6)*bm*.5+.15*Math.sin(a*23));pos.push(Math.sin(a)*r,-20,Math.cos(a)*r,Math.sin(a)*r,y,Math.cos(a)*r);if(j<n)ix.push(j*2,j*2+2,j*2+1,j*2+1,j*2+2,j*2+3);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);const m=new THREE.Mesh(g,ringM[i]);m.frustumCulled=false;FAR.add(m);});
const FARMILLS=[];for(let i=0;i<9;i++){const a=R(0,2*PI),r=R(430,460),g=G(FAR,[Math.sin(a)*r,0,Math.cos(a)*r]);g.lookAt(0,0,0);const s=R(.8,1.3);g.scale.setScalar(s);const m=ringM[1];const b=new THREE.Mesh(new THREE.CylinderGeometry(1.4,2.6,13,8),m);b.position.y=6;g.add(b);const cp=new THREE.Mesh(new THREE.SphereGeometry(1.7,8,6),m);cp.position.y=12.8;cp.scale.y=.7;g.add(cp);const sg=G(g,[0,13,1.8]);for(let q=0;q<4;q++){const sl=new THREE.Mesh(new THREE.BoxGeometry(.25,9,.1),m);sl.position.y=4.6;const h=G(sg);h.rotation.z=q*PI/2+.4;h.add(sl);const cv=new THREE.Mesh(new THREE.BoxGeometry(1.4,6.5,.06),m);cv.position.set(.75,5.6,0);h.add(cv);}FARMILLS.push(sg);}
// ---------- terrain
const DZ=[];for(let z=-587.5;z<=600;z+=25)DZ.push(z);const DX=[-48,-82];
const dpf=d=>d<.45?-.55:d<.8?-.55*(1-ez((d-.45)/.35)):0;
const hD=x=>{const a=Math.abs(x);return a<=2?2.4:a>=7?0:2.4*ez(1-(a-2)/5);};
const hE=x=>x<9?lerp(0,-.5,ez((x-7)/2)):x<28?-.5:x<30?lerp(-.5,.2,ez((x-28)/2)):x<33?lerp(.2,1.9,ez((x-30)/3)):x<36?1.9:x<38?lerp(1.9,1.7,ez((x-36)/2)):1.7;
const hW=(x,z)=>{if(x<-114)return .4;if(x<-106){const d=Math.abs(x+110);return d<1.4?1.1:lerp(1.1,x<-110?.4:0,ez(cl((d-1.4)/2.6)));}
 let y=0;if(x<-8&&x>-105.6){const zd=Math.round((z-12.5)/25)*25+12.5;y=Math.min(y,dpf(Math.abs(z-zd))*k(x,-8.2,-9.6)*k(x,-105.4,-104));for(const dx of DX)y=Math.min(y,dpf(Math.abs(x-dx)));}return y;};
W_hgt=(x,z)=>Math.abs(x)<7?hD(x):x<0?hW(x,z):hE(x);
const nearDitch=(x,z,m=1.4)=>{if(x>-7.5||x<-105.6)return false;const zd=Math.round((z-12.5)/25)*25+12.5;return Math.abs(z-zd)<m||DX.some(d=>Math.abs(x-d)<m);};
const uniq=a=>a.sort((p,q)=>p-q).filter((v,i,s)=>i===0||v-s[i-1]>.02);
function grid(xs,zs,hf,cf){const nx=xs.length,nz=zs.length,N=nx*nz,pos=new Float32Array(N*3),uv=new Float32Array(N*2),col=new Float32Array(N*3),c=new THREE.Color();let i=0;
 for(let j=0;j<nz;j++)for(let q=0;q<nx;q++){const x=xs[q],z=zs[j],y=hf(x,z);pos.set([x,y,z],i*3);uv.set([x/5,z/5],i*2);cf(x,z,y,c);col.set([c.r,c.g,c.b],i*3);i++;}
 const ix=[];for(let j=0;j<nz-1;j++)for(let q=0;q<nx-1;q++){const a=j*nx+q,b=a+1,d=a+nx,e=d+1;ix.push(a,d,b,b,d,e);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();return g;}
const FC=[0x8fc04a,0x7cb33e,0xa4cd58,0x86bb45,0x98c64e,0xaed35c];
const BRZ=[0,70,140];
const cfW=(x,z,y,c)=>{if(x<-114){c.setHex(0xb4bd6a);c.multiplyScalar(.94+.08*Math.sin(x*.07+z*.05));return;}
 if(x<-106){c.setHex(Math.abs(x+110)<1.2?0xcdb990:0x8cbf4c);return;}
 if(y<-.06){c.setHex(y>-.4?0x5d8f36:0x4f5a33);return;}
 if(x>-23&&x<-17.5&&z>6&&z<30){c.setHex(0xd2bd86);return;}
 if(x>-23&&x<-21&&z>29&&z<48){c.setHex(0xcdb98a);return;}
 const fz=Math.floor((z-12.5)/25),fx=x<-82?2:x<-48?1:0;c.setHex(FC[((fz%6+6)*3+fx*5)%6]);};
const cfE=(x,z,y,c)=>{c.setHex(x<30?0x6c7a44:x>32.6&&x<36.2?0xcab48a:(x>36&&x<92&&z>254&&z<346)?0x9cc25a:0x8cc04a);};
const xsW=uniq([...Array.from({length:25},(_,i)=>-600+i*20),-116,-114,-112.6,-111.4,-110,-108.6,-107.4,-106,-105.6,-105.4,-105,-104,-103,-23,-21,-17.5,-9.6,-9,-8.2,-7.5,-7,...Array.from({length:33},(_,i)=>-102+i*3),...DX.flatMap(d=>[d-1.2,d-.8,d-.45,d+.45,d+.8,d+1.2])]);
const zsF=uniq([...Array.from({length:301},(_,i)=>-600+i*4).filter(z=>!DZ.some(d=>Math.abs(z-d)<1.3)),...DZ.flatMap(d=>[d-1.2,d-.8,d-.45,d+.45,d+.8,d+1.2]),6,8,29,30,48]);
const gM=patchW(LM(0xffffff,{vertexColors:true,map:TXW.grass}));
add(scene,grid(xsW,zsF,hW,cfW),gM).castShadow=false;
const xsE=uniq([7,7.5,8,9,10,12,15,18,21,24,27,28,28.5,29,29.5,30,30.5,31,31.5,32,32.6,33,34,35,36,36.2,37,38,...Array.from({length:21},(_,i)=>40+i*3),...Array.from({length:26},(_,i)=>100+i*20)]);
add(scene,grid(xsE,uniq(Array.from({length:121},(_,i)=>-600+i*10).concat([254,346])),(x)=>hE(x),cfE),gM).castShadow=false;
// dike: own mesh so breaches can cut notches
const xsD=[-7,-6.4,-5.8,-5.2,-4.6,-4,-3.4,-2.8,-2.3,-2,-1.2,-.6,0,.6,1.2,2,2.3,2.8,3.4,4,4.6,5.2,5.8,6.4,7];
const zsD=uniq([...Array.from({length:481},(_,i)=>-600+i*2.5),...BRZ.flatMap(b=>Array.from({length:61},(_,i)=>b-12+i*.4))]);
const cfD=(x,z,y,c)=>c.setHex(Math.abs(x)<1.2?0xc9b58c:Math.abs(x)<2.05?0x9cc85a:0x86bb45);
const dikeG=grid(xsD,zsD,x=>hD(x),cfD),dikeM=add(scene,dikeG,gM);dikeM.castShadow=false;
const DB=dikeG.attributes.position.array.slice(),DC=dikeG.attributes.color.array.slice();
// ---------- water
const wq=(x0,x1,z0,z1,y)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0).rotateX(-PI/2).translate((x0+x1)/2,y,(z0+z1)/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/15,p.getZ(i)/15);return g;};
const WM=new THREE.MeshStandardMaterial({color:0x3a90bc,roughness:.07,metalness:.22,envMap:ENV,envMapIntensity:1.3,normalMap:NRM,normalScale:new THREE.Vector2(.2,.2),transparent:true,opacity:.9});
const canal=new THREE.Mesh(wq(4,32.5,-600,600,1.3),WM);canal.receiveShadow=true;scene.add(canal);
const ditchG=mergeGeometries([...DZ.map(d=>wq(-104.6,-8.9,d-.62,d+.62,-.12)),...DX.map(d=>wq(d-.62,d+.62,-600,600,-.12))]);const ditch=new THREE.Mesh(ditchG,WM);ditch.receiveShadow=true;scene.add(ditch);
const FM=WM.clone();FM.normalScale=WM.normalScale.clone();const flood=new THREE.Mesh(wq(-110,-5.4,-600,600,0),FM);flood.receiveShadow=true;flood.visible=false;scene.add(flood);
const iceM=new THREE.MeshStandardMaterial({map:TXW.ice,color:0xffffff,roughness:.28,metalness:.05,envMap:ENV,envMapIntensity:.9,transparent:true,opacity:1});
const iceG=wq(-110,-5.4,-600,600,0),iuv=iceG.attributes.uv;for(let i=0;i<iuv.count;i++)iuv.setXY(i,iuv.getX(i)*.5,iuv.getY(i)*.5);
const ice=new THREE.Mesh(iceG,iceM);ice.receiveShadow=true;ice.visible=false;scene.add(ice);
const ice2=new THREE.Mesh(wq(4,32.5,-600,600,1.36),iceM);ice2.receiveShadow=true;ice2.visible=false;scene.add(ice2);
// floes
const floeG=(()=>{const pts=[];const n=7;for(let i=0;i<n;i++){const a=i/n*2*PI+R(-.3,.3),r=R(.7,1.2);pts.push(new THREE.Vector2(Math.cos(a)*r,Math.sin(a)*r));}return new THREE.ExtrudeGeometry(new THREE.Shape(pts),{depth:.14,bevelEnabled:true,bevelSize:.06,bevelThickness:.04,bevelSegments:1}).rotateX(-PI/2);})();
const FLO=[];for(let i=0;i<1100;i++){const near=i<800;FLO.push([near?R(-75,-6.5):R(-108,-6.5),near?R(-70,190):R(-420,520),R(.6,3.4),R(0,6),R(-.04,.04),R(-.04,.04),R(.6,1)]);}
const floes=new THREE.InstancedMesh(floeG,new THREE.MeshStandardMaterial({color:0xeef6fb,roughness:.4,envMap:ENV,envMapIntensity:.6}),FLO.length);floes.receiveShadow=true;floes.visible=false;floes.frustumCulled=false;scene.add(floes);
// ---------- instancing helpers
const IM=(geo,mat,P,o={})=>{const m=new THREE.InstancedMesh(geo,mat,P.length),M4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),s=new THREE.Vector3(),c=new THREE.Color();
 P.forEach((p,i)=>{e.set(0,p[4]||0,o.tilt?R(-o.tilt,o.tilt):0);q.setFromEuler(e);M4.compose(v.set(p[0],p[1],p[2]),q,s.set(p[3],p[3]*(p[6]||1),p[3]));m.setMatrixAt(i,M4);m.setColorAt(i,c.set(o.white?0xffffff:(p[5]??0xffffff)));});
 m.castShadow=!!o.sh;m.receiveShadow=true;m.computeBoundingSphere();(o.P||scene).add(m);return m;};
const IMB=(b,P,o={})=>{const g=G(o.P||scene);for(const[geo,mat]of b.geos()){IM(geo,mat,P,{...o,P:g,white:!(o.tint||[]).includes(mat)});if(o.ink)IM(geo,o.ink,P,{P:g,white:1});}return g;};
const Yv=new THREE.Vector3(0,1,0);
const rod=(b,mat,p0,p1,w,d,cy)=>{const a=new THREE.Vector3(...p0),c=new THREE.Vector3(...p1),dir=c.clone().sub(a),L=dir.length(),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(Yv,dir.normalize())),m=a.add(c).multiplyScalar(.5);return b.a(cy?new THREE.CylinderGeometry(w,w,L,8):new THREE.BoxGeometry(w,L,d??w),mat,[m.x,m.y,m.z],[e.x,e.y,e.z]);};
const offBreach=z=>BRZ.every(b=>Math.abs(z-b)>9);
const MILLZ=(x,z)=>Math.hypot(x+16,z-52)<6.5,FARMZ=(x,z)=>x>-44&&x<-17&&z>9&&z<29;
// ---------- grass tufts, reeds, flowers, tulips
const GRS=G(scene),FLW=G(scene);
{const pos=[],nor=[],col=[];for(let i=0;i<6;i++){const a=i*1.05,r=R(.02,.14),x=Math.cos(a)*r,z=Math.sin(a)*r,h=R(.25,.5),w=.035,lx=R(-.14,.14),lz=R(-.1,.1);pos.push(x-w*Math.sin(a),0,z+w*Math.cos(a),x+w*Math.sin(a),0,z-w*Math.cos(a),x+lx,h,z+lz);for(let q=0;q<3;q++)nor.push(0,1,0);col.push(.55,.6,.5,.55,.6,.5,1.1,1.1,.9);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 const m=patchW(LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide})),gc=()=>[0x7fb83a,0x93c94a,0x6aa534,0xa8d455][Math.floor(rnd()*4)],P=[];
 for(let i=0;i<10000;i++){const z=R(-160,280);if(!offBreach(z))continue;const x=rnd()<.62?-R(2.1,7.2):R(2.1,4.5);P.push([x,hD(x),z,R(.7,1.5),R(0,6),gc()]);}
 for(let i=0;i<24000;i++){const x=-7-Math.pow(rnd(),1.3)*70,z=R(-70,200);if(nearDitch(x,z,.9)||MILLZ(x,z)||FARMZ(x,z))continue;P.push([x,hW(x,z),z,R(.7,1.6),R(0,6),gc()]);}
 for(let i=0;i<5000;i++){const x=R(36.3,70),z=R(-80,250);P.push([x,hE(x),z,R(.7,1.5),R(0,6),gc()]);}
 IM(g,m,P,{P:GRS});
 // reeds
 const rp2=[],rn=[],rc=[];for(let i=0;i<7;i++){const a=i*.9,x=Math.cos(a)*R(.03,.18),z=Math.sin(a)*R(.03,.18),h=R(1.3,2.2),w=.03,lx=R(-.3,.3),lz=R(-.3,.3);rp2.push(x-w,0,z,x+w,0,z,x+lx,h,z+lz,x,0,z-w,x,0,z+w,x+lx,h,z+lz);for(let q=0;q<6;q++)rn.push(0,1,0);rc.push(.45,.5,.35,.45,.5,.35,1.05,1.05,.8,.45,.5,.35,.45,.5,.35,1.05,1.05,.8);}
 const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(rp2,3));rg.setAttribute('normal',new THREE.Float32BufferAttribute(rn,3));rg.setAttribute('color',new THREE.Float32BufferAttribute(rc,3));
 const RP=[];for(let i=0;i<2600;i++){const z=R(-240,300),e=rnd()<.6;if(e&&!offBreach(z))continue;const x=e?R(4.8,6.6):R(29.2,31.4);RP.push([x,W_hgt(x,z),z,R(.8,1.3),R(0,6),[0x8fae4a,0x7c9c3c,0xa6b858][i%3]]);}
 for(let i=0;i<700;i++){const zd=DZ[Math.floor(R(20,31))],x=R(-104,-9),z=zd+(rnd()<.5?-1:1)*R(.5,1.0);RP.push([x,hW(x,z),z,R(.5,.9),R(0,6),0x8fae4a]);}
 const rm=patchW(LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide}));IM(rg,rm,RP,{P:GRS});
 IM(new THREE.CapsuleGeometry(.035,.16,3,6).translate(0,1.9,0),LM(0x6a4428),RP.filter((p,i)=>i%3==0&&p[3]>.7),{P:GRS,white:1});
 // meadow flowers
 const fb=new Bld(),pt=LM(0xffffff),ye=LM(0xffc933);for(let i=0;i<6;i++)fb.a(new THREE.CircleGeometry(.05,7),pt,[Math.cos(i*1.05)*.06,.36,Math.sin(i*1.05)*.06],[-PI/2+.3,0,0]);fb.sph(.035,ye,[0,.37,0]);pt.side=THREE.DoubleSide;
 const FP=[];for(let i=0;i<1600;i++){const d=rnd()<.45;const x=d?-R(2.3,7):-R(8,60),z=d?R(-120,260):R(-40,180);if(!offBreach(z)&&d||nearDitch(x,z)||MILLZ(x,z)||FARMZ(x,z))continue;FP.push([x,W_hgt(x,z)-.03,z,R(.9,1.6),R(0,6),[0xff4b4b,0xffffff,0xffd24a,0xb68cff,0xff8fc0][i%5]]);}
 IMB(fb,FP,{P:FLW,tint:[pt]});
 // tulips: cup + stem + leaf, planted in coloured rows
 const tb=new Bld(),cup=GL(0xffffff,.45,0),stm=LM(0x4f8f2e);tb.lat([[0,0],[.045,.012],[.06,.05],[.055,.1],[.04,.13],[.044,.14]],cup,[0,.34,0],null,10);tb.cyl(.01,.012,.36,stm,[0,.17,0],null,5);tb.sph(.05,stm,[.03,.1,0],[.35,1.6,.25]);tb.sph(.05,stm,[-.03,.08,.01],[.35,1.4,.25]);
 const TCOL=[0xe8282c,0xffd21a,0xff5fa6,0xfff6ea,0xff7a1c,0xa646d8],TP=[];
 const patch=(x0,x1,z0,z1,rw,off=0)=>{for(let x=x0;x<x1;x+=.55){const c=TCOL[(Math.floor((x-x0)/rw)+off)%6];for(let z=z0;z<z1;z+=.22)TP.push([x+R(-.06,.06),0,z+R(-.06,.06),R(1.2,1.6),R(0,6),c]);}};
 patch(-64,-50,-9,9,2.2);patch(-33,-25.5,42,49,1.6,2);patch(-21.6,-18.4,8.5,12.5,1.1,4);patch(-21.6,-18.4,23.5,27.5,1.1,1);
 IMB(tb,TP,{P:FLW,tint:[cup]});}
// ---------- trees
function treeGeo(n,kind){const gs=[],c=new THREE.Color();for(let i=0;i<n;i++){const r=kind?R(.55,.8)*(1-i/n*.55):R(.75,1.25),g=new THREE.IcosahedronGeometry(r,3);const p=g.attributes.position,q=kind?[R(-.1,.1),1.3+i*.75,R(-.1,.1)]:[R(-1.1,1.1),R(2.1,3.7),R(-1.1,1.1)];for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),f=1+.13*Math.sin(x*9+i)*Math.sin(y*8)*Math.sin(z*9+2);p.setXYZ(j,x*f,y*f,z*f);}g.computeVertexNormals();g.translate(...q);const col=[];for(let j=0;j<p.count;j++){const v=cl((p.getY(j)-1)/(kind?4:3.6)),k2=.55+.5*v;c.setRGB(k2*(.95+.1*v),k2,k2*.75);col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gs.push(g);}return mergeGeometries(gs);}
const leafM=patchW(LM(0xffffff,{vertexColors:true,map:TXW.leaf})),trunkG=new THREE.CylinderGeometry(.13,.26,2.6,9).translate(0,1.2,0),trunkM=LM(0x6b4a30);
const T1=treeGeo(7,0),T2=treeGeo(7,0),TP2=treeGeo(7,1),TC=[0x6fae3a,0x86c24a,0x5f9c36,0x9ccc55,0x79b040];
const TRS=G(scene);
const trees=(geo,P)=>{IM(geo,leafM,P,{sh:1,P:TRS});IM(trunkG,trunkM,P,{sh:1,P:TRS,white:1});};
{const pop=[],rnd1=[],rnd2=[];const tc=()=>TC[Math.floor(rnd()*5)];
 for(let z=-420;z<540;z+=9)pop.push([-102.5+R(-.3,.3),0,z,R(1.1,1.3),R(0,6),tc(),1.7]);
 for(let z=-60;z<210;z+=10)if(!MILLZ(-51,z))pop.push([-51.2,0,z,R(1,1.25),R(0,6),tc(),1.6]);
 for(let z=-300;z<250;z+=11)pop.push([39.5,1.7,z,R(1,1.25),R(0,6),tc(),1.6]);
 for(let x=-100;x<-56;x+=9)pop.push([x,0,-38,R(1,1.2),R(0,6),tc(),1.6]);
 for(const[x,z]of[[-46,9],[-47,16],[-45,24],[-44.5,31],[-40,6.5],[-33,5.5],[-20,4.5],[-13,30],[-27,60],[-24,66]])(rnd()<.5?rnd1:rnd2).push([x,0,z,R(1,1.5),R(0,6),tc()]);
 for(let i=0;i<70;i++){const x=R(-100,-12),z=R(-300,450);if(nearDitch(x,z,3)||MILLZ(x,z)||FARMZ(x,z)||(x>-70&&z>-50&&z<180&&rnd()<.7))continue;const P=rnd()<.5?rnd1:rnd2;for(let q=0;q<R(1,4);q++)P.push([x+R(-4,4),0,z+R(-4,4),R(.9,1.5),R(0,6),tc()]);}
 for(let i=0;i<60;i++){const x=R(42,110),z=R(180,420);if(x<92&&z>250&&z<350)continue;(i%2?rnd1:rnd2).push([x,1.7,z,R(1,1.6),R(0,6),tc()]);}
 for(let i=0;i<40;i++){const x=R(-200,-125),z=R(-300,400);(i%2?rnd1:rnd2).push([x,.4,z,R(1,1.6),R(0,6),tc()]);}
 trees(TP2,pop);trees(T1,rnd1);trees(T2,rnd2);}
// ---------- materials for buildings
const MW={brick:LM(0xffffff,{map:rp(TXW.brick,3,1.6)}),brickW:LM(0xffffff,{map:rp(TXW.brick,.45,.45)}),brick2:LM(0xf0c8b0,{map:rp(TXW.brick,2,1.6)}),brick3:LM(0xd88a70,{map:rp(TXW.brick,2,1.6)}),
 white:GL(0xf8f4ea,.4,.02),pan:LM(0xffffff,{map:rp(TXW.pan,.32,.32)}),slate:GL(0xffffff,.35,.15,{map:rp(TXW.slate,.3,.3)}),thatch:patchW(LM(0xffffff,{map:rp(TXW.thatch,5,2)})),
 win:LM(0xffffff,{map:TXW.win}),shutG:LM(0xffffff,{map:TXW.shutG}),doorG:LM(0xffffff,{map:TXW.doorG}),wood:LM(0xffffff,{map:TXW.wood}),dark:LM(0x4a3424),stone:LM(0xffffff,{map:TXW.stone}),
 arch:LM(0xffffff,{map:TXW.arch}),green:GL(0x2b7a48,.35,.05),gold:GL(0xffc83a,.2,.9),hay:patchW(LM(0xffffff,{map:rp(TXW.thatch,3,1)})),red:LM(0xd23b30)};
const prism=(w,h,L)=>new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w,0),new THREE.Vector2(0,h),new THREE.Vector2(w,0)]),{depth:L,bevelEnabled:false}).translate(0,0,-L/2);
const winS=(b,p,ry,s=1,sh=MW.shutG)=>{const c=Math.cos(ry),n=Math.sin(ry),o=(a,y,d)=>[p[0]+a*c+d*n,p[1]+y,p[2]-a*n+d*c];b.box(.9*s,1.2*s,.12,MW.win,o(0,0,0),[0,ry,0]);b.box(1.06*s,.12,.2,MW.white,o(0,-.64*s,.04),[0,ry,0]);for(const a of[-.72,.72])b.box(.5*s,1.2*s,.08,sh,o(a*s,0,.02),[0,ry,0]);};
// ---------- hero farmhouse (front gable faces +x / the dike)
{const b=new Bld(),F=[-26,0,18],q=(x,y,z)=>[F[0]+x,F[1]+y,F[2]+z];
 b.box(8,4,9,MW.brick,q(0,2,0));b.box(8.1,.5,9.1,MW.brick3,q(0,.25,0));
 for(const s of[1,-1]){const g=new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-4.5,0),new THREE.Vector2(0,5.15),new THREE.Vector2(4.5,0)]),{depth:.25,bevelEnabled:false});b.a(g,MW.brickW,q(s>0?3.75:-4,4,0),[0,PI/2,0]);
  rod(b,MW.white,q(4.2*s,3.95,-4.95),q(4.2*s,9.55,0),.16,.4);rod(b,MW.white,q(4.2*s,3.95,4.95),q(4.2*s,9.55,0),.16,.4);}
 b.a(prism(4.9,5.6,8.8),MW.pan,q(0,3.98,0),[0,PI/2,0]);b.box(8.9,.3,.5,MW.slate,q(0,9.6,0));
 b.box(.7,2,.7,MW.brick,q(-1.5,8.6,1.6));b.box(.9,.2,.9,MW.white,q(-1.5,9.65,1.6));
 b.box(.14,2.3,1.2,MW.doorG,q(4.04,1.15,-2));b.box(.2,.18,1.5,MW.white,q(4.06,2.38,-2));
 winS(b,q(4.05,1.9,1.2),PI/2);winS(b,q(4.05,1.9,3.2),PI/2,.8);winS(b,q(4.05,5.8,0),PI/2,.9);winS(b,q(-4.05,1.9,0),-PI/2);
 for(const z of[-4.55,4.55])for(const x of[-2.2,0,2.2])winS(b,q(x,1.9,z),z>0?0:PI);
 for(const z of[1.2,3.2]){b.box(.35,.3,1.2,MW.green,q(4.3,1.1,z));for(let i=0;i<5;i++)b.sph(.12,MW.red,q(4.35,1.33,z-.45+i*.22));}
 b.box(.5,.08,1.8,MW.wood,q(4.6,.5,.2));for(const z of[-.5,.9])b.box(.08,.5,.08,MW.dark,q(4.6,.25,z));
 // stolp barn: square, big thatched pyramid roof
 b.box(11,3.2,11,MW.brick2,q(-10.2,1.6,0));b.box(11.1,.4,11.1,MW.brick3,q(-10.2,.2,0));
 b.a(new THREE.ConeGeometry(9.1,8.5,4,1),MW.thatch,q(-10.2,3.15+4.25,0),[0,PI/4,0]);b.box(.6,.9,.6,MW.thatch,q(-10.2,11.6,0));
 b.box(3.2,2.8,.14,MW.doorG,q(-10.2,1.4,5.53));b.box(3.6,.2,.3,MW.white,q(-10.2,2.9,5.55));for(const x of[-13.8,-6.6])winS(b,q(x,1.8,5.56),0,.8);winS(b,q(-15.73,1.8,0),-PI/2,.8);
 // white picket garden fence + gate posts
 const pf=(x0,z0,x1,z1)=>{const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.35);for(let i=0;i<=n;i++)b.box(.07,.8,.07,MW.white,q(lerp(x0,x1,i/n),.4,lerp(z0,z1,i/n)));rod(b,MW.white,q(x0,.55,z0),q(x1,.55,z1),.05,.08);rod(b,MW.white,q(x0,.25,z0),q(x1,.25,z1),.05,.08);};
 pf(4.3,-4.6,8,-4.6);pf(8,-4.6,8,-2.8);pf(8,-1.2,8,9.6);pf(4.3,9.6,8,9.6);
 const fh=b.done(scene,INK(.035));fh.traverse(m=>{if(m.isMesh&&m.material.type!=='MeshBasicMaterial')m.castShadow=m.receiveShadow=true;});}
// ---------- haystacks, hay barrack, fences, footbridge, dike posts
{const hb=new Bld();hb.lat([[0,0],[1.6,0],[1.75,.9],[1.6,1.8],[1.1,2.6],[.45,3.1],[0,3.25]],MW.hay,[0,0,0],null,14);hb.cyl(.06,.06,.8,MW.dark,[0,3.4,0],null,6);
 const HP=[[-46,0,28],[-55,0,4],[-60,0,30],[-31,0,-4],[-70,0,55],[-40,0,80],[-58,0,108],[-34,0,133],[-88,0,72],[-75,0,-20]].map(p=>[...p,R(.85,1.15),R(0,6)]);
 W_GROUPS={haystacks:IMB(hb,HP,{sh:1,ink:INK(.03)})};
 const b=new Bld();const B=[-37,0,31];for(const[x,z]of[[-2,-2],[2,-2],[-2,2],[2,2]])b.cyl(.12,.14,6.4,MW.wood,[B[0]+x,3.2,B[2]+z],null,8);
 b.a(new THREE.ConeGeometry(3.6,2.2,4,1),MW.thatch,[B[0],5.6,B[2]],[0,PI/4,0]);b.lat([[0,0],[2.1,0],[2.2,1.4],[2.0,2.8],[1.4,3.8],[0,4.4]],MW.hay,[B[0],0,B[2]],[0,PI/4,0],4);
 // fences
 const fen=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/2.2);for(let i=0;i<=n;i++)b.box(.13,1.15,.13,MW.wood,[lerp(x0,x1,i/n),.57,lerp(z0,z1,i/n)]);for(const y of[.5,.92])rod(b,MW.wood,[x0,y,z0],[x1,y,z1],.06,.12);};
 fen(-100,-10.8,-50,-10.8);fen(-46,-10.8,-12,-10.8);fen(-100,35.8,-50,35.8);fen(-46,35.8,-24,35.8);fen(-20,35.8,-10,35.8);fen(-46.3,-9,-46.3,8);fen(-46.3,40,-46.3,60);fen(-100,64.2,-50,64.2);fen(-46,64.2,-10,64.2);fen(-49.7,64,-49.7,110);
 // footbridge over the ditch between farm and mill
 const F0=[-22,0,37.5];for(let i=0;i<9;i++){const u=i/8,z=F0[2]-2.4+u*4.8,y=.25+Math.sin(u*PI)*.35;b.box(1.5,.1,.56,MW.wood,[F0[0],y,z],[(u-.5)*-.5,0,0]);}
 for(const s of[-1,1]){for(let i=0;i<5;i++){const u=i/4,z=F0[2]-2.3+u*4.6,y=.25+Math.sin(u*PI)*.35;b.box(.1,.95,.1,MW.white,[F0[0]+s*.7,y+.45,z]);}for(let i=0;i<4;i++){const u0=i/4,u1=(i+1)/4;rod(b,MW.white,[F0[0]+s*.7,.25+Math.sin(u0*PI)*.35+.9,F0[2]-2.3+u0*4.6],[F0[0]+s*.7,.25+Math.sin(u1*PI)*.35+.9,F0[2]-2.3+u1*4.6],.07,.1);}}
 for(const z of[-1.5,1.5])for(const s of[-.6,.6])b.box(.16,.9,.16,MW.dark,[F0[0]+s,-.1,F0[2]+z]);
 // a few posts + rope rail along the dike crest
 for(const[z0,z1]of[[14,60],[82,130],[152,230],[-80,-12]]){for(let z=z0;z<=z1;z+=3)b.box(.15,1,.15,MW.wood,[-2.15,2.9,z]);rod(b,MW.wood,[-2.15,3.25,z0],[-2.15,3.25,z1],.05,.05);}
 const fg=b.done(scene,INK1);fg.traverse(m=>{if(m.isMesh&&m.material.type!=='MeshBasicMaterial')m.castShadow=m.receiveShadow=true;});}
// ---------- cows (cute, ink outlined)
{const b=new Bld(),wh=LM(0xfaf6ee),bk=LM(0x262120),pk=LM(0xf4a6a8),hn=LM(0xf0e2c0);
 b.sph(.5,wh,[0,1.0,0],[.78,.7,1.45]);b.sph(.22,bk,[.27,1.08,.15],[.6,1,1.4]);b.sph(.2,bk,[-.28,1.0,-.3],[.6,1.1,1.3]);b.sph(.22,bk,[.05,1.28,-.35],[1.3,.45,1.1]);
 b.sph(.29,wh,[0,1.3,.86],[.82,.85,1.05]);b.sph(.2,bk,[.12,1.42,.86],[.7,.6,.8]);b.sph(.2,pk,[0,1.17,1.1],[1.1,.78,.75]);for(const s of[-1,1]){b.sph(.03,bk,[s*.07,1.17,1.25]);b.sph(.065,wh,[s*.13,1.38,1.08]);b.sph(.04,bk,[s*.135,1.38,1.13]);b.sph(.08,wh,[s*.31,1.44,.84],[1.7,.5,.9]);b.cyl(.025,.045,.18,hn,[s*.17,1.6,.8],[0,0,-s*.5],6);
  for(const z of[-.45,.45]){b.cyl(.085,.075,.7,wh,[s*.22,.37,z],null,8);b.cyl(.09,.09,.1,bk,[s*.22,.05,z],null,8);}}
 b.sph(.12,pk,[0,.68,-.32]);rod(b,wh,[0,1.15,-.7],[0,.6,-.82],.025,null,1);b.sph(.06,bk,[0,.56,-.83],[1,1.6,1]);
 const CP=[];for(let i=0;i<60&&CP.length<26;i++){const x=R(-98,-11),z=R(-60,190);if(nearDitch(x,z,2.4)||MILLZ(x,z)||Math.hypot(x+30,z-18)<15||(x>-64&&x<-50&&z>-10&&z<10))continue;CP.push([x,0,z,1,R(0,6)]);}
 W_GROUPS.cows=IMB(b,CP,{sh:1,ink:INK(.025)});}
// ---------- barges on the canal
const BARGES=[];{const hull=(s)=>{const sh=new THREE.Shape();sh.moveTo(0,7.6*s);sh.bezierCurveTo(1.2*s,6.6*s,1.75*s,4*s,1.75*s,1*s);sh.lineTo(1.75*s,-5.5*s);sh.bezierCurveTo(1.75*s,-7*s,.9*s,-7.4*s,0,-7.4*s);sh.bezierCurveTo(-.9*s,-7.4*s,-1.75*s,-7*s,-1.75*s,-5.5*s);sh.lineTo(-1.75*s,1*s);sh.bezierCurveTo(-1.75*s,4*s,-1.2*s,6.6*s,0,7.6*s);return sh;};
 const tar=GL(0x3a2c22,.38,.1),gr=GL(0x2f7a4c,.3,.08),cr=GL(0xf3e6c8,.45,0),rf=GL(0xb4472c,.35,.05);
 for(const[z,ry]of[[36,0],[94,PI]]){const g=G(scene,[25.2,0,z]);g.rotation.y=ry;const b=new Bld();
  b.a(new THREE.ExtrudeGeometry(hull(1),{depth:1.15,bevelEnabled:false,curveSegments:10}),tar,[0,.75,0],[-PI/2,0,0]);b.a(new THREE.ExtrudeGeometry(hull(1.03),{depth:.22,bevelEnabled:false,curveSegments:10}),gr,[0,1.72,0],[-PI/2,0,0]);b.a(new THREE.ExtrudeGeometry(hull(1.05),{depth:.08,bevelEnabled:false,curveSegments:10}),MW.white,[0,1.94,0],[-PI/2,0,0]);
  b.box(2.5,1.1,7,cr,[0,2.5,-.8]);b.a(new THREE.CylinderGeometry(1.32,1.32,7.2,16,1,false,-PI/2,PI),rf,[0,3.05,-.8],[-PI/2,0,0]);for(const s of[-1,1])for(let i=0;i<4;i++)b.box(.06,.5,.6,MW.win,[s*1.26,2.6,-3.6+i*1.8]);
  b.cyl(.09,.12,7,MW.wood,[0,5,3.4],null,8);b.cyl(.17,.17,4.2,cr,[0,2.6,4.6],[PI/2,0,0],10);b.box(.15,1.7,1.3,MW.wood,[0,1.4,-7.6]);rod(b,MW.wood,[0,2.2,-7.6],[0,2.5,-5.8],.08,.08);
  for(const s of[-1,1])b.a(new THREE.CylinderGeometry(.7,.35,2,10,1,false,0,PI).scale(1,1,.1),MW.wood,[s*1.86,1.5,2.2],[0,s*PI/2,0]);
  b.done(g,INK(.03));g.traverse(m=>{if(m.isMesh&&m.material.type!=='MeshBasicMaterial')m.castShadow=m.receiveShadow=true;});BARGES.push(g);}}
// ---------- star prop: the windmill at (-16,0,52); sails face +x (the dike)
{const M=G(scene,[-16,0,52]),b=new Bld(),bri=LM(0xffffff,{map:rp(TXW.brick,11,4)}),grn=GL(0xffffff,.3,.12,{map:rp(TXW.plank,4,1)}),wht=GL(0xfbf7ee,.32,.04),cap=GL(0xffffff,.5,.05,{map:rp(TXW.shingle,6,2)}),
  brass=GL(0xe0ac3c,.18,.95),dk=LM(0x4a3424),wd=LM(0xffffff,{map:TXW.wood}),dR=LM(0xffffff,{map:TXW.doorR}),sR=LM(0xffffff,{map:TXW.shutR}),win=MW.win,P8=PI/8;
 b.cyl(3.4,4.1,6,bri,[0,3,0],[0,P8,0],8);b.cyl(4.3,4.35,.45,MW.stone,[0,.22,0],[0,P8,0],8);b.cyl(3.48,3.48,.22,wht,[0,5.9,0],[0,P8,0],8);
 for(const[ry,s]of[[0,1],[PI,-1]]){const tb=.107;b.box(.24,2.6,1.4,dR,[s*3.66,1.35,0],[0,ry,tb]);b.box(.28,.2,1.8,wht,[s*3.55,2.75,0],[0,ry,tb]);b.box(.28,2.7,.16,wht,[s*3.68,1.35,.8],[0,ry,tb]);b.box(.28,2.7,.16,wht,[s*3.68,1.35,-.8],[0,ry,tb]);
  b.box(.25,.35,.25,brass,[s*3.85,2.25,1.15]);b.sph(.13,GL(0xfff2b0,.2,0,{emissive:0x806020}),[s*3.85,2.0,1.15]);}
 for(const s of[1,-1])winS(b,[0,3.4,s*3.47],s>0?0:PI,.8,sR);
 // stage: deck on struts with railing
 b.cyl(4.6,4.6,.24,wd,[0,6.05,0],[0,P8,0],8);for(let i=0;i<8;i++){const a=P8+i*PI/4;rod(b,dk,[Math.sin(a)*3.75,3.4,Math.cos(a)*3.75],[Math.sin(a)*4.45,5.95,Math.cos(a)*4.45],.18);}
 for(let i=0;i<8;i++){const a0=P8+i*PI/4,a1=a0+PI/4,p0=[Math.sin(a0)*4.45,0,Math.cos(a0)*4.45],p1=[Math.sin(a1)*4.45,0,Math.cos(a1)*4.45];for(let j=0;j<3;j++){const u=j/3;b.box(.1,1.05,.1,dk,[lerp(p0[0],p1[0],u),6.65,lerp(p0[2],p1[2],u)]);}for(const y of[7.15,6.65])rod(b,y>7?wht:dk,[p0[0],y,p0[2]],[p1[0],y,p1[2]],y>7?.1:.06,y>7?.14:.06);}
 // upper body: tarred green planks with white corner trim
 b.cyl(2.2,3.35,8.6,grn,[0,10.3,0],[0,P8,0],8);for(let i=0;i<8;i++){const a=P8+i*PI/4;rod(b,wht,[Math.sin(a)*3.39,6,Math.cos(a)*3.39],[Math.sin(a)*2.24,14.6,Math.cos(a)*2.24],.15);}
 b.cyl(2.32,2.32,.3,wht,[0,14.55,0],[0,P8,0],8);
 const tl=.123;for(const[ry,s]of[[0,1],[PI,-1]]){b.box(.22,2,1.1,dR,[s*2.95,7.3,0],[0,ry,tl]);b.box(.26,.18,1.4,wht,[s*2.85,8.35,0],[0,ry,tl]);
  for(const[y,a]of[[9.4,2.68],[12.3,2.31]]){b.box(.16,1.05,.8,win,[s*a,y,0],[0,ry,tl]);for(const z of[-.66,.66])b.box(.12,1.05,.5,sR,[s*(a+.02),y,z],[0,ry,tl]);b.box(.24,.12,1.0,wht,[s*(a+.04),y-.58,0],[0,ry,tl]);}}
 // cap
 b.a(new THREE.LatheGeometry([[0,0],[2.55,0],[2.62,.5],[2.42,1.5],[1.92,2.4],[1.1,3.0],[0,3.2]].map(q=>new THREE.Vector2(...q)),20),cap,[0,14.7,0],null,[1.22,1,1]);
 b.cyl(2.62,2.62,.32,wht,[0,14.7,0],null,24);b.box(.16,1.3,2.9,wht,[3.0,15.9,0],[0,0,-.25]);b.box(.12,1.45,3.1,GL(0x2b7a48,.3,.05),[2.96,15.9,0],[0,0,-.25]);
 rod(b,dk,[1.6,16.05,0],[4.6,16.35,0],.32,null,1);for(const x of[3.4,4.2])b.cyl(.36,.36,.14,brass,[x,16.3,0],[0,0,PI/2-.1],12);
 b.cyl(0,.46,.7,brass,[5.15,16.36,0],[0,0,-PI/2],16);b.cyl(.5,.5,.25,brass,[4.75,16.35,0],[0,0,PI/2],16);
 // tail pole + braces + wheel down to the stage
 rod(b,dk,[-2.6,15.4,0],[-5.4,6.9,0],.32);rod(b,dk,[-2.2,15.0,1.3],[-4.7,9,0],.16);rod(b,dk,[-2.2,15.0,-1.3],[-4.7,9,0],.16);b.tor(.75,.07,wd,[-5.6,7.7,0]);for(let i=0;i<4;i++)rod(b,wd,[-5.6+Math.cos(i*PI/4)*.75,7.7+Math.sin(i*PI/4)*.75,0],[-5.6-Math.cos(i*PI/4)*.75,7.7-Math.sin(i*PI/4)*.75,0],.05);
 b.done(M,INK(.045));M.traverse(m=>{if(m.isMesh&&m.material.type!=='MeshBasicMaterial')m.castShadow=m.receiveShadow=true;});
 // sails: 4 lattice sails with canvas
 const sg=G(M,[4.8,16.35,0]),one=new Bld(),lat=LM(0x9a4428),can=GL(0xffffff,.6,0,{map:TXW.canvas,side:THREE.DoubleSide});
 one.box(.26,11.4,.3,wht,[0,6,0]);for(const y of[10.5,11.2])one.box(.3,.35,.34,MW.red,[0,y,0]);one.box(.06,8.8,.5,GL(0x2b7a48,.3,.05),[.05,7.1,-.42]);
 one.box(.1,9,.1,lat,[.1,7.1,2.3]);one.box(.1,9,.1,lat,[.1,7.1,.3]);for(let y=2.6;y<=11.5;y+=.5)one.box(.07,.07,2.2,lat,[.12,y,1.25]);
 one.box(.03,6.6,1.9,can,[.2,8.1,1.3]);one.box(.06,.06,2.2,MW.white,[.24,4.75,1.25]);
 const four=new Bld();for(const[geo,mat]of one.geos())for(let i=0;i<4;i++)four.a(geo,mat,[0,0,0],[PI/4+i*PI/2,0,0]);
 four.done(sg,INK(.035));sg.traverse(m=>{if(m.isMesh&&m.material.type!=='MeshBasicMaterial')m.castShadow=m.receiveShadow=true;});
 W_MILL={g:M,sails:sg,hub:[-16+4.8,16.35,52],stage:6.2};}
// ---------- smaller polder mills (same family, simpler) + extra farms
const SMILLS=[];{const sm=(x,y,z,ry,s)=>{const g=G(scene,[x,y,z]);g.rotation.y=ry;g.scale.setScalar(s);const b=new Bld();b.cyl(2.1,3.4,11,MW.thatch,[0,5.5,0],null,8);b.cyl(3.5,3.5,.4,MW.brick,[0,.2,0],null,8);b.box(.2,2,1,MW.doorG,[3.05,1,0]);
  b.a(new THREE.SphereGeometry(2.3,12,8,0,2*PI,0,PI/2),MW.thatch,[0,11,0],null,[1.2,.9,1]);b.cyl(2.35,2.35,.3,MW.white,[0,11,0],null,16);const sg=G(g,[3.2,11.8,0]);const sb=new Bld();
  for(let i=0;i<4;i++){const a=i*PI/2;sb.a(new THREE.BoxGeometry(.22,8.4,.24),MW.white,[0,Math.cos(a)*4.4,Math.sin(a)*4.4],[a,0,0]);sb.a(new THREE.BoxGeometry(.06,6,1.7),MW.white,[.12,Math.cos(a)*5.3-Math.sin(a)*1,Math.sin(a)*5.3+Math.cos(a)*1],[a,0,0]);}
  b.done(g,INK2);sb.done(sg,INK2);g.traverse(m=>{if(m.isMesh&&m.material.type!=='MeshBasicMaterial')m.castShadow=m.receiveShadow=true;});SMILLS.push(sg);};
 sm(-92,0,215,PI*.1,1);sm(-74,0,-168,-.2,1.05);sm(-97,0,392,.3,.95);sm(66,1.7,140,PI,1);sm(-68,0,330,0,.9);sm(-160,.4,-60,.5,1);
 const b=new Bld();for(const[x,z,ry]of[[-72,142,0],[-88,-58,.2],[-62,262,-.15]]){const c=Math.cos(ry),n=Math.sin(ry),q=(a,y,d)=>[x+a*c+d*n,y,z-a*n+d*c];b.box(6,3.2,7,MW.brick,q(0,1.6,0),[0,ry,0]);b.a(prism(3.8,4.2,6.4),MW.pan,q(0,3.15,0),[0,ry+PI/2,0]);b.box(8,2.8,8,MW.brick2,q(-7,1.4,0),[0,ry,0]);b.a(new THREE.ConeGeometry(6.6,6,4,1),MW.thatch,q(-7,5.8,0),[0,ry+PI/4,0]);winS(b,q(3.05,1.7,1.5),ry+PI/2,.8);b.box(.12,2,1,MW.doorG,q(3.05,1,-1.3),[0,ry,0]);}
 b.done(scene,INK1).traverse(m=>{if(m.isMesh&&m.material.type!=='MeshBasicMaterial')m.castShadow=m.receiveShadow=true;});}
// ---------- Woerden: walled town east of the canal, gabled brick houses + church tower
{const b=new Bld(),Y=1.7,BR=[MW.brick,MW.brick2,MW.brick3];
 const gab=(x,z,w,d,h,mat,roof)=>{b.box(d,h,w,mat,[x+d/2,Y+h/2,z]);b.a(prism(w/2+.15,w*.85,d),roof,[x+d/2,Y+h,z],[0,PI/2,0]);const n=4,rh=w*.85;for(let i=0;i<n;i++){const ww=w*(1-(i+.5)/n)+.2;b.box(.35,rh/n,ww,mat,[x-.05,Y+h+rh/n*(i+.5),z]);b.box(.45,.12,ww+.1,MW.white,[x-.08,Y+h+rh/n*(i+1),z]);}
  b.box(.4,.15,w+.1,MW.white,[x-.08,Y+h,z]);const fl=Math.floor(h/2.6);for(let f=0;f<fl;f++)for(const s of(w>5.5?[-1.4,1.4]:[-1,1])){if(f==0&&s<0)continue;b.box(.1,1.25,.85,MW.win,[x-.02,Y+1.5+f*2.6,z+s]);}b.box(.12,2,1,MW.doorG,[x-.03,Y+1,z-1.2]);b.box(.1,.9,.6,MW.win,[x-.12,Y+h+rh*.35,z]);};
 for(const X of[40,53,67])for(let z=262;z<340;){const w=R(5,6.8);if(!(X>45&&Math.abs(z+w/2-300)<13)&&!(Math.abs(z+w/2-300)<w/2+3.8))gab(X+R(-.4,.4),z+w/2,w,R(8,10),R(6.5,10),BR[Math.floor(rnd()*3)],rnd()<.75?MW.pan:MW.slate);z+=w+.05;}
 // church: tower west end + nave
 const tx=57,tz=300;b.box(8,30,8,MW.brick,[tx,Y+15,tz]);for(const y of[8,15,22,29])b.box(8.3,.45,8.3,MW.stone,[tx,Y+y,tz]);
 for(const[dx,dz,ry]of[[-4.06,0,-PI/2],[4.06,0,PI/2],[0,-4.06,PI],[0,4.06,0]])for(const s of[-1.4,1.4]){const c=Math.cos(ry),n=Math.sin(ry);b.box(1.1,3.2,.12,MW.arch,[tx+dx+s*c,Y+25.4,tz+dz-s*n],[0,ry,0]);b.box(1.1,2.6,.12,MW.arch,[tx+dx+s*c,Y+17.4,tz+dz-s*n],[0,ry,0]);}
 b.cyl(3.2,3.7,5,MW.brick,[tx,Y+32.5,tz],[0,PI/8,0],8);b.cyl(3.85,3.85,.4,MW.stone,[tx,Y+30.2,tz],[0,PI/8,0],8);b.a(new THREE.ConeGeometry(3.4,15,8),MW.slate,[tx,Y+42.5,tz],[0,PI/8,0]);b.sph(.55,MW.gold,[tx,Y+50.4,tz]);b.cyl(.06,.06,2,MW.gold,[tx,Y+51.5,tz],null,6);b.a(new THREE.ConeGeometry(.35,1.1,6),MW.gold,[tx+.2,Y+52.4,tz],[0,0,-PI/2]);
 b.box(22,13,12,MW.brick2,[tx+15,Y+6.5,tz]);b.a(prism(6.4,8,22.4),MW.slate,[tx+15,Y+13,tz],[0,PI/2,0]);for(let i=0;i<5;i++)for(const s of[-1,1])b.box(1.6,6,.12,MW.arch,[tx+7+i*4,Y+6.5,tz+s*6.04],[0,s>0?0:PI,0]);
 // town wall with towers and a gate facing the canal
 const wall=(x0,z0,x1,z1)=>{b.box(Math.max(1.1,Math.abs(x1-x0)),4.2,Math.max(1.1,Math.abs(z1-z0)),MW.brick,[(x0+x1)/2,Y+2.1,(z0+z1)/2]);const L=Math.hypot(x1-x0,z1-z0),n=Math.floor(L/1.4);for(let i=0;i<n;i++){const u=(i+.5)/n;b.box(.7,.7,.7,MW.brick,[lerp(x0,x1,u),Y+4.5,lerp(z0,z1,u)]);}};
 wall(37,255,37,296.5);wall(37,303.5,37,345);wall(37,255,92,255);wall(37,345,92,345);
 for(const z of[255,345,277,323]){b.cyl(2.4,2.6,7,MW.brick,[37,Y+3.5,z],null,16);b.a(new THREE.ConeGeometry(2.9,3.6,16),MW.pan,[37,Y+8.8,z]);}
 b.box(6,10,7,MW.brick,[37.5,Y+5,300]);b.box(.12,4.5,3.4,MW.arch,[34.45,Y+2.25,300],[0,-PI/2,0]);b.a(new THREE.ConeGeometry(5.2,5,4),MW.slate,[37.5,Y+12.5,300],[0,PI/4,0]);for(const s of[-1,1])b.box(.12,1.2,.9,MW.win,[34.45,Y+7.5,300+s*1.6],[0,-PI/2,0]);
 b.done(scene,INK1).traverse(m=>{if(m.isMesh&&m.material.type!=='MeshBasicMaterial')m.castShadow=m.receiveShadow=true;});}
// ---------- breaches: notch in the dike + gushing stream + foam/spray
const fl={lv:0,y:-.12};
const notchY=(x,z,zb,f)=>{const d=cl(f*1.6),w=lerp(1.4,5.6,ez(cl(f))),pr=1-ez(cl((Math.abs(z-zb)-w*.5)/(w*.5)));return 2.45-2.4*d*pr;};
const dikeAt=(x,z)=>{let y=hD(x);for(const B of W_BREACH)if(B.f>0&&Math.abs(z-B.z)<12)y=Math.min(y,notchY(x,z,B.z,B.f));return y;};
const gnd=(x,z)=>Math.abs(x)<7?dikeAt(x,z):x<0?hW(x,z):hE(x);
const foamM=new THREE.MeshStandardMaterial({map:TXW.foam,color:0xffffff,roughness:.12,metalness:.1,envMap:ENV,envMapIntensity:.9,transparent:true,vertexColors:true,depthWrite:false,emissive:0x0a1620});
W_BREACH=BRZ.map(zb=>{const NX=44,NZ=13,N=NX*NZ,g=new THREE.BufferGeometry(),pos=new Float32Array(N*3),uv=new Float32Array(N*2),col=new Float32Array(N*4),ix=[];
 for(let j=0;j<NX-1;j++)for(let q=0;q<NZ-1;q++){const a=j*NZ+q,b2=a+1,d=a+NZ,e=d+1;ix.push(a,d,b2,b2,d,e);}
 g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(col,4));g.setIndex(ix);
 const mesh=new THREE.Mesh(g,foamM);mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=2;scene.add(mesh);
 const mk=(n,sz)=>Array.from({length:n},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:TXW.puff,transparent:true,depthWrite:false,color:0xffffff}));s.u=[rnd(),rnd(),rnd(),sz];s.visible=false;scene.add(s);return s;});
 const B={z:zb,f:0,mesh,foam:mk(34,1),spray:mk(18,.6),
  sY(x,z){const L=Math.max(fl.y,-.1)+.07,f=this.f;let y=lerp(1.34,L,ez(cl((3-x)/10)));return Math.max(y,gnd(x,z)+.06);},
  hw(x){const w=lerp(1.4,5.6,ez(cl(this.f)));return w*.5*(1+1.6*ez(cl((-x-4)/12)));},
  set(f){f=cl(f);if(f===this.f&&this._lv===fl.y)return;this.f=f;this._lv=fl.y;
   const p=dikeG.attributes.position.array,c=dikeG.attributes.color.array;for(let i=0;i<p.length/3;i++){const z=DB[i*3+2];if(Math.abs(z-zb)>12)continue;const x=DB[i*3],y0=DB[i*3+1],y=f>0?Math.min(y0,notchY(x,z,zb,f)):y0;p[i*3+1]=y;const m=cl((y0-y)/.25);for(let q=0;q<3;q++)c[i*3+q]=lerp(DC[i*3+q],[.16,.11,.06][q],m);}
   dikeG.attributes.position.needsUpdate=dikeG.attributes.color.needsUpdate=true;dikeG.computeVertexNormals();
   const vis=k(f,.28,.45);mesh.visible=vis>0;if(!mesh.visible)return;
   for(let j=0;j<NX;j++){const u=j/(NX-1),x=lerp(7.5,-22,u),hw=this.hw(x);for(let q=0;q<NZ;q++){const v=q/(NZ-1)*2-1,z=zb+v*hw,i=j*NZ+q;let y=this.sY(x,z)+.13*(1-v*v)*k(f,.3,.7)*(1-ez(cl((-x-6)/10)));pos.set([x,y,z],i*3);uv.set([-x/5,v*hw/3],i*2);
     const a=(1-ez(cl((Math.abs(v)-.7)/.3)))*k(u,0,.08)*(1-ez(cl((u-.7)/.3)))*vis;col.set([1,1,1,a],i*4);}}
   g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=g.attributes.uv.needsUpdate=true;g.computeVertexNormals();},
  anim(t){const f=this.f,v=k(f,.3,.55);for(const[list,isF]of[[this.foam,1],[this.spray,0]])list.forEach((s,i)=>{if(v<=0){s.visible=false;return;}const[u0,u1,u2,sz]=s.u;
    const p=fr(t*(isF?.32:.7)+u0),x=isF?lerp(-1.5,-15,p):lerp(-.8,-8.5,p),hw=this.hw(x)*(isF?.95:.6),z=zb+(u1*2-1)*hw,y=this.sY(x,z)+(isF?.25+p*.25:Math.sin(p*PI)*(1.2+2.6*u2)*v+.2);
    s.position.set(x,y,z);const sc=(isF?(1+2.6*p)*(.6+.6*u2):(.5+1.4*p))*v*sz*(.6+.5*f);s.scale.set(sc,sc*.8,1);s.material.opacity=Math.sin(Math.min(p,.999)*PI)*(isF?.95:.8);s.visible=true;});}};
 return B;});
// ---------- flood
W_FLOOD={level:0,ice:0,slush:0,set(level,ic=0,sl=0){level=cl(level);ic=cl(ic);sl=cl(sl);this.level=level;this.ice=ic;this.slush=sl;
 const y=level>0?lerp(-.08,.5,level):-.12;fl.y=y;flood.visible=level>.001;flood.position.y=y;ice.position.y=y+.04;WU.wl.value=level>.001?y:-10;
 FM.color.setHex(0x2f88bc).lerp(new THREE.Color(0x4f7488),sl);FM.envMapIntensity=lerp(1.05,.75,sl);FM.normalScale.setScalar(lerp(.13,.28,sl));FM.opacity=lerp(.9,.96,sl);FM.roughness=lerp(.06,.18,sl);
 ice.visible=flood.visible&&ic>.01;ice2.visible=ic>.01;iceM.opacity=ic;
 floes.visible=flood.visible&&sl>.01;if(floes.visible&&this._sl!==sl+y){this._sl=sl+y;const M4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),s=new THREE.Vector3();FLO.forEach(([x,z,sc,ry,ta,tb,sq],i)=>{const S=Math.max(.001,sc*ez(cl(sl*1.3-(i%7)*.04)));q.setFromEuler(e.set(ta,ry,tb));M4.compose(v.set(x,y-.03,z),q,s.set(S,1,S*sq));floes.setMatrixAt(i,M4);});floes.instanceMatrix.needsUpdate=true;}}};
// ---------- moods
const MOOD={
 day:{a:0x2f7fe0,b:0x8cc6f5,c:0xe8f5fb,sc:0xfff0c8,sd:[-.5,.62,.6],sun:0xfff0d0,si:2.7,h:1.55,hc:0xcfe6ff,hg:0x8f9a5a,fog:0xc6e2f2,fn:90,ff:760,tint:[1.02,1,.97],cl:0xffffff,fr:0},
 gold:{a:0x3c74c4,b:0xa8c4dc,c:0xffd690,sc:0xffb456,sd:[-.72,.26,-.55],sun:0xffbe70,si:3.2,h:1.3,hc:0xffdcb8,hg:0x9a8a50,fog:0xf3d6a6,fn:80,ff:700,tint:[1.1,1,.86],cl:0xfff0dc,fr:0},
 winter:{a:0x4a90e2,b:0xa8d4f4,c:0xf0f7fc,sc:0xfff6e8,sd:[-.4,.42,.75],sun:0xfff6ea,si:2.5,h:1.75,hc:0xdcecff,hg:0xaab4bc,fog:0xdeebf6,fn:90,ff:720,tint:[.98,1,1.05],cl:0xffffff,fr:1},
 dusk:{a:0x5658a8,b:0xf2927a,c:0xffd286,sc:0xffa050,sd:[-.84,.17,-.5],sun:0xffaa6a,si:3.1,h:1.3,hc:0xeec4dc,hg:0xa87050,fog:0xf5bb8e,fn:80,ff:680,tint:[1.06,.97,.92],cl:0xffcab0,fr:0}};
const envS=new THREE.Scene();envS.add(new THREE.Mesh(new THREE.SphereGeometry(100,32,16),skyW));const envCl=new THREE.MeshBasicMaterial({color:0xffffff});
for(let i=0;i<16;i++){const a=i/16*2*PI+R(0,.3),e=R(.1,.45),m=new THREE.Mesh(new THREE.SphereGeometry(R(9,17),12,8),envCl);m.scale.y=.4;m.position.set(Math.cos(a)*80*Math.cos(e),80*Math.sin(e),Math.sin(a)*80*Math.cos(e));envS.add(m);}
const envG=new THREE.Mesh(new THREE.CircleGeometry(95,32).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0x6e9a50}));envG.position.y=-6;envS.add(envG);const envB=new THREE.Mesh(new THREE.CylinderGeometry(90,90,9,48,1,true),new THREE.MeshBasicMaterial({color:0x5a8a4a,side:THREE.DoubleSide}));envB.position.y=.5;envS.add(envB);
const ENVC={};let MN='',SD=new THREE.Vector3(-.5,.62,.6);const ring0=[new THREE.Color(0x7aa6a0),new THREE.Color(0x5e9454)],cT=new THREE.Color();
W_mood=n=>{const m=MOOD[n]||MOOD.day,u=skyW.uniforms;u.a.value.setHex(m.a);u.b.value.setHex(m.b);u.c.value.setHex(m.c);u.sc.value.setHex(m.sc);u.sd.value.set(...m.sd);SD.set(...m.sd).normalize();
 sun.color.setHex(m.sun);sun.intensity=m.si;hemi.intensity=m.h;hemi.color.setHex(m.hc);hemi.groundColor.setHex(m.hg);scene.fog.color.setHex(m.fog);scene.fog.near=m.fn;scene.fog.far=m.ff;PU.tint.value.setRGB(...m.tint);
 ringM.forEach((q,i)=>q.color.copy(ring0[i]).lerp(cT.setHex(m.fog),i?.38:.62).lerp(cT.setHex(0xeef4f8),m.fr*.35));CLM.forEach(c=>c.color.setHex(m.cl));envCl.color.setHex(m.cl);envG.material.color.setHex(m.fr?0xdfe8ee:0x6e9a50);envB.material.color.copy(ring0[1]).lerp(cT.setHex(m.fog),.3).lerp(cT.setHex(0xe8f0f4),m.fr*.6);
 WU.fr.value=m.fr;FLW.visible=!m.fr;leafM.color.setHex(m.fr?0xe2d8cc:0xffffff);
 if(MN!==n){MN=n;const e=ENVC[n]||(ENVC[n]=pm.fromScene(envS,.02,.1,500).texture);WM.envMap=FM.envMap=e;foamM.envMap=e;iceM.envMap=e;floes.material.envMap=e;}};
// ---------- per-frame
W_tick=t=>{W_MILL.sails.rotation.x=-t*.85;SMILLS.forEach((s,i)=>s.rotation.x=-t*(.6+.13*i)-i);FARMILLS.forEach((s,i)=>s.rotation.z=t*(.4+.1*(i%3))+i);
 NRM.offset.set(t*.018,t*.011);TXW.foam.offset.set(-t*1.5,0);CLD.rotation.y=t*.0015;BARGES.forEach((g,i)=>{g.position.y=Math.sin(t*1.3+i*2)*.04;g.rotation.z=Math.sin(t*.9+i)*.012;});
 for(const B of W_BREACH)B.anim(t);
 FAR.position.set(camera.position.x,0,camera.position.z);
 const d=new THREE.Vector3();camera.getWorldDirection(d);const hi=camera.position.y>12,L=hi?Math.min(60,camera.position.y*1.2):12,tx=camera.position.x+d.x*L,tz=camera.position.z+d.z*L,big=hi?110:32,sc=sun.shadow.camera;
 if(sc.right!==big){sc.left=sc.bottom=-big;sc.right=sc.top=big;sc.far=hi?420:200;sc.updateProjectionMatrix();}const D=hi?200:90;sun.position.set(tx+SD.x*D,SD.y*D,tz+SD.z*D);sun.target.position.set(tx,0,tz);sun.target.updateMatrixWorld();};
W_SPOTS={breach0:[0,2.4,0],breach1:[0,2.4,70],breach2:[0,2.4,140],dikeTop:[0,2.4,30],dikeFootWest:[-7.5,0,30],canal:[18,1.3,40],towpath:[34.5,1.9,40],barge:[25.2,1.9,36],
 farmHouse:[-26,0,18],farmYard:[-19.5,0,18],farmDoor:[-21.9,0,16],gardenGate:[-18,0,16],millBase:[-16,0,52],millDoor:[-12.2,0,52],millStage:[-12.1,6.2,52],millHub:[-11.2,16.35,52],footbridge:[-22,.6,37.5],
 tulips:[-57,0,0],cowField:[-60,0,90],waterEdge:[-108,1.1,60],farDike:[-110,1.1,60],armyCamp:[-160,.4,60],woerden:[45,1.7,300],woerdenGate:[34,1.7,300],churchTower:[57,1.7,300],churchTop:[57,52,300]};
W_GROUPS.flowers=FLW;W_GROUPS.grass=GRS;W_GROUPS.trees=TRS;W_GROUPS.barges=BARGES;
W_mood('day');W_FLOOD.set(0);
seed=s0;}

// ===== FLOOD CAST (helper B): Dutch farmers, French soldiers, hand props (3D, ink), and an instanced marching army.
// Appended after a_head.js + puppet.js. Globals: X_P, X_axePose, X_axe, X_musketPose, X_musket, X_flag, X_ARMY, X_hideAll.
// ---- puppets (same look in every shot)
const X_OUT={
  axeman:{coat:'#6b3f22',sleeve:'#f6f1e6',shirt:'#f6f1e6',collar:'point',collarC:'#f6f1e6',kerchief:'#d8322a',buttons:'#e8c14a',shorts:'#6f8299',cap:'beret',capC:'#1d1a22',hairS:'short',hair:'#d9a640',stubble:1,glove:'#ffffff',boot:'#e8b45a',sole:'#a8742e',stitch:1},
  wife:{coat:'#2f4f7a',blouse:'#fbf6ee',sleeve:'#fbf6ee',collar:'round',collarC:'#fbf6ee',skirt:1,skirtC:'#c8322a',apron:'#fbf6ee',cap:'bandana',capC:'#fbf6ee',hairS:'bun',hair:'#c98a3a',lash:1,lips:'#c23a3a',blushS:.6,glove:'#ffffff',boot:'#e8b45a',sole:'#a8742e'},
  farmer1:{coat:'#4f7a3a',sleeve:'#efe6d2',shirt:'#efe6d2',collar:'point',collarC:'#efe6d2',belt:'#5a3a1e',shorts:'#7a5a3a',cap:'straw',beard:'#7a4a22',must:'#7a4a22',hairS:'short',hair:'#7a4a22',glove:'#ffffff',boot:'#e8b45a',sole:'#a8742e',stitch:1},
  farmer2:{coat:'#8a3a2a',sleeve:'#efe6d2',shirt:'#efe6d2',collar:'point',collarC:'#efe6d2',kerchief:'#2f6fbf',shorts:'#4a5468',cap:'beret',capC:'#3d5a7a',must:'#c8642a',stubble:1,freckles:1,hairS:'short',hair:'#c8642a',glove:'#ffffff',boot:'#e8b45a',sole:'#a8742e'},
  dutchOff:{coat:'#2b2a33',shirt:'#f6f1e6',lapel:1,buttons:'#e8c14a',cuff:'#e8c14a',sash:'#ff7a1a',kerchief:'#ff8a1e',cap:'tricorn',capC:'#1d1a22',must:'#5a3a22',hairS:'short',hair:'#5a3a22',glove:'#f1e6d0',boot:'#151515',stitch:1},
  french1:{coat:'#2f55b0',collar:'point',collarC:'#2f55b0',webbing:'#f4f1ea',buttons:'#e8c14a',cuff:'#d8322a',belt:'#f4f1ea',shorts:'#24345e',cap:'tricorn',capC:'#151418',must:'#3a2a20',hairS:'short',hair:'#3a2a20',glove:'#ffffff',boot:'#151515',stitch:1},
  french2:{coat:'#2f55b0',collar:'point',collarC:'#2f55b0',webbing:'#f4f1ea',buttons:'#e8c14a',cuff:'#d8322a',belt:'#f4f1ea',shorts:'#24345e',cap:'tricorn',capC:'#151418',stubble:1,hairS:'short',hair:'#8a5a2a',glove:'#ffffff',boot:'#151515',stitch:1},
  frenchOff:{coat:'#24398a',shirt:'#f6f1e6',lapel:1,dbl:'#e8c14a',rings:'#e8c14a',cuff:'#e8c14a',buttons:'#e8c14a',sash:'#f4f1ea',cap:'tricorn',capC:'#151418',must:'#4a2a16',hairS:'long',hair:'#4a2a16',glove:'#f1e6d0',boot:'#151515',stitch:1},
};
// tricorn hats get a cockade (rosette) painted over the hat badge, after every prun
function X_cockade(P,c1,c2){const q=P._pose;if(!q)return;const x=P.x,UY=(q.crouch||0)+cl(q.sit||0)*26+(q.bob||0),hs=P.o.headS||1,sq=q.sq||0;
  x.save();x.translate(60,34);x.translate(300,1170);x.rotate(q.lean||0);x.scale(1+sq*.5,1-sq);x.translate(-300,-1170);x.translate(300,555+UY+(q.hdrop||0));x.rotate(q.tilt||0);x.scale(hs,hs);x.translate(-300,-555);
  const cx=300+(q.turn||0)*8,cy=418-122;x.lineJoin='round';
  x.beginPath();for(let i=0;i<=24;i++){const a=i/24*2*PI,r=i%2?40:46;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}x.closePath();x.fillStyle=c1;x.fill();x.lineWidth=9;x.strokeStyle=PINK;x.stroke();
  x.beginPath();x.arc(cx,cy,20,0,2*PI);x.fillStyle=c2;x.fill();x.lineWidth=6;x.stroke();x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.arc(cx-8,cy-8,6,0,2*PI);x.fill();x.restore();P.tex.needsUpdate=true;}
{const X_prun0=prun;prun=function(P,...a){const r=X_prun0(P,...a);if(P.xPost)P.xPost(P);return r;};}
const X_P={};for(const k of Object.keys(X_OUT))X_P[k]=pup(X_OUT[k]);for(const k in X_P)X_P[k].g.visible=false;
for(const k of['french1','french2','frenchOff'])X_P[k].xPost=P=>X_cockade(P,'#fbf8f0','#e8c14a');X_P.dutchOff.xPost=P=>X_cockade(P,'#ff7a1a','#fbf8f0');
// ---- small helpers
const X_V=()=>new THREE.Vector3();
function X_frame(P,a,b,lift){// world basis for a prop lying in the puppet's picture plane: y along a->b, z toward the camera
  const n=new THREE.Vector3(Math.sin(P.g.rotation.y),0,Math.cos(P.g.rotation.y)),y=b.clone().sub(a);if(y.lengthSq()<1e-6)y.set(0,1,0);y.normalize();
  const x=new THREE.Vector3().crossVectors(y,n).normalize(),z=new THREE.Vector3().crossVectors(x,y);return{x,y,z,n};}
function X_place(o,pos,B,s,flip,depth){o.visible=true;o.position.copy(pos).addScaledVector(B.n,depth*s);o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(B.x,B.y,B.z));o.scale.set(s*flip,s,s);}
const X_fists=new Map();
function X_fist(P,side,pos,B){let f=X_fists.get(P);if(!f){f={};for(const sd of['L','R']){const b=new Bld();b.sph(.05,GL(P.o.glove||'#ffffff',.5,0),[0,0,0],[1.05,.9,.75]);f[sd]=b.done(scene,INK(.012));f[sd].visible=false;}X_fists.set(P,f);}
  const g=f[side],s=P.g.scale.y||1;g.visible=true;g.position.copy(pos).addScaledVector(B.n,.07*s);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(B.x,B.y,B.z));g.scale.setScalar(s);}
// ---- AXE: X_axePose(swing) -> beat extras for prun; X_axe(P,swing) draws the axe in the hands (call after prun)
// swing 0 = raised up behind the head, 1 = chopped down in front (axe head near the ground on the puppet's right)
const X_axeA=sw=>lerp(-2.0,.6,ez(cl(sw)));   // handle angle on screen (canvas, y down)
function X_axePose(sw){const e=ez(cl(sw)),u=1-e,a=X_axeA(sw);
  const hR=[u*u*455+2*u*e*470+e*e*382,u*u*505+2*u*e*470+e*e*720],hL=[hR[0]-60*Math.cos(a),hR[1]-60*Math.sin(a)];return{hR,hL,noSwing:1,touch:1};}   // left hand below the right, near the knob
const X_axeM=(()=>{const b=new Bld(),wood=GL('#b07a40',.45,0),steel=GL('#a7b0bb',.22,.8),edge=GL('#f4f7fa',.1,.95),band=GL('#3a3d44',.4,.4);
  b.cyl(.024,.03,1.05,wood,[0,.35,0]);b.sph(.036,wood,[0,-.18,0],[1,.8,1]);   // handle + knob
  b.box(.1,.13,.05,steel,[.0,.82,0]);b.box(.06,.12,.045,band,[-.07,.82,0]);   // eye + poll
  const sh=new THREE.Shape();sh.moveTo(.04,.05);sh.quadraticCurveTo(.13,.07,.22,.16);sh.quadraticCurveTo(.29,0,.22,-.16);sh.quadraticCurveTo(.13,-.07,.04,-.05);sh.closePath();
  const eg=new THREE.Shape();eg.moveTo(.2,.155);eg.quadraticCurveTo(.27,0,.2,-.155);eg.lineTo(.22,-.16);eg.quadraticCurveTo(.29,0,.22,.16);eg.closePath();
  const ex=(S,d)=>new THREE.ExtrudeGeometry(S,{depth:d,bevelEnabled:true,bevelThickness:.005,bevelSize:.005,bevelSegments:1,curveSegments:14}).translate(0,0,-d/2);
  b.a(ex(sh,.03),steel,[0,.82,0]);b.a(ex(eg,.036),edge,[0,.82,0]);
  return b;})();
const X_axes=new Map();
function X_axe(P,sw){let g=X_axes.get(P);if(!g){g=X_axeM.done(scene,INK(.016));X_axes.set(P,g);}
  P.g.updateMatrixWorld(true);const R=phand(P,'R'),s=P.g.scale.y||1,fl=P.pl.scale.x<0?-1:1,ry=P.g.rotation.y,a=X_axeA(sw);
  const d=new THREE.Vector3(Math.cos(ry)*Math.cos(a)*fl,-Math.sin(a),-Math.sin(ry)*Math.cos(a)*fl),L=R.clone().addScaledVector(d,-.095*s),B=X_frame(P,R,R.clone().add(d));
  X_place(g,R,B,s,fl,sw<.3?-.06:.05);X_fist(P,'R',R,B);X_fist(P,'L',L,B);return g;}
// ---- MUSKET: mode 'port' (across the body) | 'shoulder' (upright on the right shoulder)
function X_musketPose(m='port'){return m==='shoulder'?{hR:[418,700],hL:[205,860],noSwing:1,touch:1}:{hR:[372,800],hL:[236,640],noSwing:1,touch:1};}
const X_musM=(()=>{const b=new Bld(),wood=GL('#7a4a24',.4,0),steel=GL('#5a606c',.3,.7),brass=GL('#d9a53a',.25,.6);
  b.box(.07,.36,.1,wood,[0,.03,0]);b.box(.05,.5,.06,wood,[0,.45,.0]);b.cyl(.02,.022,1.05,steel,[0,1.12,.01],null,12);
  b.box(.075,.03,.105,brass,[0,-.15,0]);b.box(.03,.08,.05,steel,[0,.34,.045]);b.cyl(.026,.026,.03,brass,[0,1.4,.01],null,12);b.cyl(.026,.026,.03,brass,[0,.85,.01],null,12);
  return b;})();
const X_muss=new Map();
function X_musket(P,m='port'){P.g.updateMatrixWorld(true);let g=X_muss.get(P);if(!g){g=X_musM.done(scene,INK(.012));X_muss.set(P,g);}
  const R=phand(P,'R'),L=phand(P,'L'),s=P.g.scale.y||1,fl=P.pl.scale.x<0?-1:1;let B;
  if(m==='shoulder'){const ry=P.g.rotation.y,tl=.2*fl,d=new THREE.Vector3(Math.cos(ry)*Math.sin(tl),Math.cos(tl),-Math.sin(ry)*Math.sin(tl));B=X_frame(P,R,R.clone().add(d));
    const p=R.clone().addScaledVector(B.y,-.12*s);X_place(g,p,B,s,1,.05);X_fist(P,'R',R,B);}
  else{B=X_frame(P,R,L);const p=R.clone().addScaledVector(B.y,-.3*s);X_place(g,p,B,s,1,.05);X_fist(P,'R',R,B);X_fist(P,'L',L,B);}
  return g;}
// ---- FLAG: French royal white flag with gold fleurs-de-lis, on a pole held upright in one hand. X_flag(P,t,{side:'L'})
function X_fleur(q,x,y,s,c='#e8c14a'){q.save();q.translate(x,y);q.scale(s,s);q.beginPath();
  q.moveTo(0,-60);q.bezierCurveTo(22,-34,22,-8,6,10);q.lineTo(-6,10);q.bezierCurveTo(-22,-8,-22,-34,0,-60);   // centre petal
  for(const d of[-1,1]){q.moveTo(d*6,6);q.bezierCurveTo(d*26,-16,d*58,-20,d*56,8);q.bezierCurveTo(d*54,22,d*40,20,d*36,10);q.bezierCurveTo(d*40,2,d*32,-2,d*22,10);q.closePath();}
  q.rect(-26,10,52,12);q.moveTo(-6,22);q.lineTo(6,22);q.lineTo(12,46);q.lineTo(-12,46);q.closePath();
  for(const d of[-1,1]){q.moveTo(d*8,22);q.bezierCurveTo(d*20,30,d*28,38,d*30,46);q.lineTo(d*16,46);q.closePath();}
  q.fillStyle=c;q.fill();q.lineWidth=5;q.strokeStyle='#5a3a10';q.lineJoin='round';q.stroke();q.restore();}
const X_flagTex=ctex(512,360,(q,w,h)=>{q.fillStyle='#fbf8f0';q.fillRect(0,0,w,h);const gr=q.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,.25)');gr.addColorStop(1,'rgba(150,140,120,.18)');q.fillStyle=gr;q.fillRect(0,0,w,h);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){if((i+j)%2)continue;X_fleur(q,70+i*124,70+j*112,.9);}X_fleur(q,256,180,1.25);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)if((i+j)%2){X_fleur(q,70+i*124,70+j*112,.55);}
  q.lineWidth=18;q.strokeStyle='#e8c14a';q.strokeRect(9,9,w-18,h-18);q.lineWidth=3;q.strokeStyle='#5a3a10';q.strokeRect(1.5,1.5,w-3,h-3);q.strokeRect(18,18,w-36,h-36);});
const X_clothGeo=()=>new THREE.PlaneGeometry(1.2,.84,20,6).translate(.6,0,0);
function X_wave(geo,t,amp=.07,ph=0){const p=geo.attributes.position,b=geo.userData.b||(geo.userData.b=p.array.slice());for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1];p.setXYZ(i,x-.04*x*x,y-.06*x*x,amp*x*Math.sin(x*5.5-t*7+ph)+amp*.4*x*Math.sin(y*3+t*4.3));}p.needsUpdate=true;geo.computeVertexNormals();}
const X_flags=new Map();
function X_flag(P,t,o={}){P.g.updateMatrixWorld(true);const side=o.side||'L';let F=X_flags.get(P);
  if(!F){const b=new Bld(),wood=GL('#8a5a2a',.45,0),gold=GL('#e8c14a',.22,.7);b.cyl(.025,.028,2.9,wood,[0,.95,0],null,12);b.lat([[0,0],[.05,.02],[.03,.08],[.012,.2],[0,.24]],gold,[0,2.4,0]);b.sph(.045,gold,[0,-.52,0]);
    const g=b.done(scene,INK(.012)),geo=X_clothGeo(),cl1=add(g,geo,new THREE.MeshStandardMaterial({map:X_flagTex,side:THREE.DoubleSide,roughness:.6,envMap:ENV,envMapIntensity:.5}),[.03,2.0,0]);
    const ink=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0x140f0c,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:4,polygonOffsetUnits:4}));ink.scale.set(1.02,1.04,1);ink.position.set(.022,2.0,-.006);g.add(ink);
    F={g,geo};X_flags.set(P,F);}
  const H=phand(P,side),s=P.g.scale.y||1,up=H.clone().add(new THREE.Vector3(0,1,0)),B=X_frame(P,H,up);X_place(F.g,H,B,s,P.pl.scale.x<0?-1:1,-.06);
  X_wave(F.geo,t,.07,o.ph||0);X_fist(P,side,H,B);return F.g;}
// ---- ARMY: instanced cute soldiers (blue coat, white crossbelts, black tricorne, musket + bayonet), drummers and flag bearers.
const X_A=(()=>{const N=1600,NS=96;let sd=12345;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const part=(geo,col,M)=>{let g=geo.index?geo.toNonIndexed():geo.clone();for(const n of Object.keys(g.attributes))if(!['position','normal'].includes(n))g.deleteAttribute(n);if(M)g.applyMatrix4(M);
    const c=new THREE.Color(col),a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
  const T=(p,r=[0,0,0],s=[1,1,1])=>new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r||[0,0,0]))),new THREE.Vector3(...(s||[1,1,1])));
  const BL='#2f55b0',WH='#f4f1ea',SK='#f8d6b4',HT='#16151a',RD='#d8322a',GD='#e8c14a';
  const C=(rt,rb,h,s=16)=>new THREE.CylinderGeometry(rt,rb,h,s),S=(r)=>new THREE.SphereGeometry(r,14,10),Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
  const body=mergeGeometries([part(C(.19,.28,.56),BL,T([0,1.0,0])),part(C(.21,.19,.36),BL,T([0,1.44,0])),part(C(.245,.245,.06),WH,T([0,.96,0])),
    part(C(.07,.06,.5),BL,T([.27,1.32,0],[0,0,.14])),part(C(.07,.06,.5),BL,T([-.27,1.32,0],[0,0,-.14])),part(C(.075,.075,.1),RD,T([.305,1.07,0],[0,0,.14])),part(C(.075,.075,.1),RD,T([-.305,1.07,0],[0,0,-.14])),
    part(S(.06),SK,T([.315,.98,.02])),part(S(.06),SK,T([-.315,.98,.02])),
    part(Bx(.065,.78,.03),WH,T([0,1.3,.2],[0,0,.58])),part(Bx(.065,.78,.03),WH,T([0,1.3,.2],[0,0,-.58])),part(Bx(.065,.78,.03),WH,T([0,1.3,-.2],[0,0,.58])),part(Bx(.065,.78,.03),WH,T([0,1.3,-.2],[0,0,-.58])),
    part(S(.032),GD,T([0,1.3,.225])),part(Bx(.12,.09,.05),WH,T([0,1.61,.11])),
    part(S(.175),SK,T([0,1.78,0])),part(S(.026),'#1a1210',T([.062,1.8,.158])),part(S(.026),'#1a1210',T([-.062,1.8,.158])),part(S(.04),'#f4a0a0',T([.1,1.74,.13],null,[1,.6,.4])),part(S(.04),'#f4a0a0',T([-.1,1.74,.13],null,[1,.6,.4])),
    part(C(.27,.27,.05,3),HT,T([0,1.9,-.02],[0,PI,0])),part(C(.15,.18,.13),HT,T([0,1.98,0])),part(C(.272,.272,.012,3),GD,T([0,1.925,-.02],[0,PI,0]))]);
  const leg=mergeGeometries([part(Bx(.13,.42,.15),'#232a40',T([0,-.2,0])),part(Bx(.11,.36,.12),'#3a3a44',T([0,-.6,0])),part(Bx(.13,.08,.24),'#111',T([0,-.82,.04]))]);
  const tilt=T([-.33,1.0,.06],[-.1,0,.06]);
  const mus=mergeGeometries([part(Bx(.07,.42,.1),'#7a4a24',T([0,0,0])),part(C(.022,.022,1.15,8),'#4a4e58',T([0,.78,.01])),part(Bx(.075,.03,.105),GD,T([0,-.2,0]))]).applyMatrix4(tilt);
  const bay=new THREE.ConeGeometry(.018,.32,6).translate(0,1.52,.01).applyMatrix4(tilt);
  const drum=mergeGeometries([part(C(.17,.17,.24,18),BL,T([0,1.0,.33],[.5,0,0])),part(C(.18,.18,.04,18),RD,T([0,1.1,.39],[.5,0,0])),part(C(.18,.18,.04,18),RD,T([0,.9,.27],[.5,0,0])),part(C(.165,.165,.25,18),'#fbf8f0',T([0,1.0,.33],[.5,0,0])),
    part(C(.012,.012,.42,6),'#e8c99a',T([.14,1.28,.38],[.5,0,-.7])),part(C(.012,.012,.42,6),'#e8c99a',T([-.14,1.28,.38],[.5,0,.7]))]);
  const pole=mergeGeometries([part(C(.025,.028,2.6,8),'#8a5a2a',T([.3,1.6,.08])),part(new THREE.ConeGeometry(.05,.2,8),GD,T([.3,3.0,.08]))]);
  const cloth=new THREE.PlaneGeometry(1.0,.7,10,1).translate(.5,0,0);{const p=cloth.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,.08*x*Math.sin(x*6));p.setY(i,p.getY(i)-.06*x*x);}cloth.computeVertexNormals();cloth.translate(.32,2.5,.08);}
  const VC=(r=.38,m=.05)=>GL('#ffffff',r,m,{vertexColors:true});
  const mk=(geo,mat,n,ink)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;m.count=0;scene.add(m);let k=null;if(ink){k=new THREE.InstancedMesh(geo,INK(ink),n);k.frustumCulled=false;k.count=0;k.instanceMatrix=m.instanceMatrix;scene.add(k);}return{m,k};};
  const R={body:mk(body,VC(),N,.026),leg:mk(leg,VC(.6,0),2*N,.022),mus:mk(mus,VC(.3,.25),N,.014),bay:mk(bay,GL('#e6edf4',.12,.95),N),drum:mk(drum,VC(.3,.05),NS,.02),pole:mk(pole,VC(.35,.3),NS,.014),
    cloth:mk(cloth,new THREE.MeshStandardMaterial({map:X_flagTex,side:THREE.DoubleSide,roughness:.6,envMap:ENV,envMapIntensity:.5}),NS)};
  R.cloth.m.castShadow=false;
  const rnd=[];for(let i=0;i<N;i++)rnd.push([rr(),rr(),rr(),rr(),rr(),rr()]);
  return{N,NS,R,rnd};})();
const X_ARMY=(()=>{const{N,NS,R,rnd}=X_A,M=new THREE.Matrix4(),M2=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S1=new THREE.Vector3(1,1,1),Z=new THREE.Matrix4().makeScale(0,0,0);
  const legM=(base,s,a,out)=>out.multiplyMatrices(base,M2.compose(V.set(s*.1,.86,0),Q.setFromEuler(E.set(a,0,0)),S1));
  const LM2=new THREE.Matrix4();
  function hide(){for(const k in R){R[k].m.count=0;if(R[k].k)R[k].k.count=0;}}
  function set(t,o={}){const x0=o.x||0,z0=o.z||0,y0=o.y||0,rows=o.rows||12,cols=o.cols||20,sp=o.spacing||1.4,yaw=o.yaw||0,mv=o.march??1.2,st=o.state||'march',t0=o.t0||0;
    const fx=Math.sin(yaw),fz=Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
    let cx=x0,cz=z0;const walkT=st==='march'?t-t0:0;if(st==='march'){cx+=fx*mv*walkT;cz+=fz*mv*walkT;}
    const blocks=[{dx:0,dz:0,rows,cols},...(o.blocks||[]).map(b=>({rows,cols,...b}))];
    let n=0,ns=0,nb=0;const rate=Math.max(mv,.6)/.72*PI;
    for(const bk of blocks)for(let r=0;r<bk.rows;r++)for(let c=0;c<bk.cols;c++){if(n>=N)break;const q=rnd[n%N],edge=(r===bk.rows-1||c===0||c===bk.cols-1);
      if(r===bk.rows-1&&q[5]<.35)continue;if((c===0||c===bk.cols-1)&&r>2&&q[5]<.15)continue;   // ragged back row and flanks
      const jit=edge?.3:.16;let u=(c-(bk.cols-1)/2)*sp+bk.dx+(q[0]-.5)*jit*sp,w=-r*sp+bk.dz+(q[1]-.5)*jit*sp;
      let face=yaw,lean=0,legA=0,bob=0,wob=0;const ph=(st==='march'?walkT:t)*rate+(q[2]-.5)*.5;
      if(st==='march'){legA=.42*Math.sin(ph);bob=.035*Math.abs(Math.cos(ph));lean=.05;wob=.03*Math.sin(ph+q[3]*6);}
      else if(st==='stand'){wob=.05*Math.sin(t*.7+q[3]*9)*(q[4]>.7?1:.3);lean=.01*Math.sin(t+q[2]*7);}
      else if(st==='stop'){const dt=Math.max(0,t-t0),rd=.35+r*.12,k2=cl(dt/rd);   // front stops first, the rows behind walk on a step and bunch up
        w=w-(-r*sp)*0+(r*sp)*.3*ez(cl((dt-.1*r)/(1.2)))*1;const walking=dt<rd+.1*r?1-k2:0;legA=.4*Math.sin(dt*rate+(q[2]-.5))*walking;
        const jl=Math.exp(-dt*1.2);lean=-.12*Math.sin(cl(dt/.5)*PI)*(r===0?1:.5)+.03*Math.sin(t*3+q[3]*9)*(1-jl*.5);
        wob=(q[4]-.5)*.5*ez(cl(dt/1.5))+.06*Math.sin(t*2.3+q[3]*9);u+=.12*Math.sin(t*1.7+q[2]*9)*ez(cl(dt/1.2));w+=.1*Math.sin(t*1.3+q[4]*9)*ez(cl(dt/1.2));}
      else if(st==='retreat'){const dt=Math.max(0,t-t0),tr=ez(cl((dt-q[3]*.5)/.6));face=yaw+PI*tr;const go=Math.max(0,dt-.6-q[3]*.5);w-=mv*go*(1+.15*(q[4]-.5));legA=(tr>.2?.45:0)*Math.sin(dt*rate*1.2+q[2]);bob=.04*Math.abs(legA);lean=.06*tr;wob=.06*Math.sin(t*2+q[3]*9);}
      const px=cx+rx*u+fx*w,pz=cz+rz*u+fz*w;
      M.compose(V.set(px,y0+bob,pz),Q.setFromEuler(E.set(lean,face+wob,0,'YXZ')),S1);
      R.body.m.setMatrixAt(n,M);legM(M,1,legA,LM2);R.leg.m.setMatrixAt(2*n,LM2);legM(M,-1,-legA,LM2);R.leg.m.setMatrixAt(2*n+1,LM2);
      const drummer=r===0&&c%7===3&&ns<NS,bearer=r===1&&bk.cols>6&&(c===Math.floor(bk.cols/2)||c===Math.floor(bk.cols/5)||c===Math.floor(bk.cols*4/5))&&ns<NS;
      if(drummer||bearer){R.mus.m.setMatrixAt(n,Z);R.bay.m.setMatrixAt(n,Z);
        if(drummer){R.drum.m.setMatrixAt(nb,M);nb++;}
        if(bearer){R.pole.m.setMatrixAt(ns,M);M2.compose(V.set(.3,0,.08),Q.setFromEuler(E.set(0,.25*Math.sin(t*1.6+q[3]*6),0)),S1).premultiply(M);M2.multiply(LM2.makeTranslation(-.3,0,-.08));R.cloth.m.setMatrixAt(ns,M2);ns++;}}
      else{R.mus.m.setMatrixAt(n,M);R.bay.m.setMatrixAt(n,M);}
      n++;}
    const cnt=(k,c)=>{R[k].m.count=c;R[k].m.instanceMatrix.needsUpdate=true;if(R[k].k)R[k].k.count=c;};
    cnt('body',n);cnt('leg',2*n);cnt('mus',n);cnt('bay',n);cnt('drum',nb);cnt('pole',ns);cnt('cloth',ns);
    return{count:n,cx,cz};}
  return{set,hide,R:X_A.R};})();
X_ARMY.hide();
// hide every cast object (call at the start of every frame)
function X_hideAll(){for(const k in X_P)X_P[k].g.visible=false;for(const m of[X_axes,X_muss])for(const g of m.values())g.visible=false;for(const F of X_flags.values())F.g.visible=false;
  for(const f of X_fists.values()){f.L.visible=f.R.visible=false;}X_ARMY.hide();}

// ===== LK captions: 2-3 word phrases, word-by-word karaoke highlight (Montserrat Black, white + thick dark stroke)
// LK_capInit(words,{key:/regex/,y:68,size:84}) once; LK_capTick(t,{key,y,yAt:t=>y%|null}) every frame.
const LK_cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const LK_back=(x,s=1.9)=>{x=LK_cl(x);return 1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2);};
let LK_PHR=[],LK_box=null,LK_cur=-1,LK_sp=[];
function LK_capInit(words,opts={}){
  const clean=s=>s.replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu,'').trim();
  LK_PHR=[];let cur=null;
  for(const w0 of words){const w={w:clean(w0.w),s:w0.s,e:w0.e};if(!w.w)continue;
    if(cur&&(cur.ws.length>=3||cur.txt.length+w.w.length>15||/[.,!?;:]$/.test(cur.txt)||w.s-cur.e>.3)){LK_PHR.push(cur);cur=null;}
    if(!cur)cur={txt:w.w,s:w.s,e:w.e,ws:[w]};else{cur.txt+=' '+w.w;cur.e=w.e;cur.ws.push(w);}}
  if(cur)LK_PHR.push(cur);
  if(!document.getElementById('lkcss')){const st=document.createElement('style');st.id='lkcss';st.textContent=
    `.lkc{position:absolute;left:50%;font-family:Mont;font-weight:900;white-space:nowrap;line-height:1;letter-spacing:-1px;text-align:center;pointer-events:none;will-change:transform,opacity}
     .lkc span{display:inline-block;margin:0 .2em;color:#fff;paint-order:stroke fill;-webkit-text-stroke:16px #120d0a;text-shadow:0 7px 0 rgba(10,6,4,.55),0 10px 22px rgba(0,0,0,.35);transform-origin:50% 60%;will-change:transform}`;
    document.head.appendChild(st);}
  const ui=document.getElementById('ui');LK_box=document.createElement('div');LK_box.className='lkc';LK_box.style.fontSize=(opts.size||84)+'px';LK_box.style.display='none';ui.appendChild(LK_box);LK_cur=-1;
  return LK_PHR;}
function LK_capTick(t,opts={}){
  if(!LK_box)return;let ci=-1;
  for(let i=0;i<LK_PHR.length;i++){const p=LK_PHR[i],n=LK_PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e){ci=i;}}
  if(ci<0){LK_box.style.display='none';return;}
  const p=LK_PHR[ci],key=opts.key;
  if(ci!==LK_cur){LK_cur=ci;LK_box.textContent='';LK_sp=p.ws.map(w=>{const s=document.createElement('span');s.textContent=w.w;LK_box.appendChild(s);return s;});
    LK_box.style.transform='translate(-50%,-50%)';const fs=opts.size||84;LK_box.style.fontSize=fs+'px';const wd=LK_box.offsetWidth;if(wd>960)LK_box.style.fontSize=Math.floor(fs*960/wd)+'px';}
  LK_box.style.display='block';
  const ya=opts.yAt?opts.yAt(t):null;LK_box.style.top=(ya??opts.y??68)+'%';
  const x=(t-(p.s-.02))/.15,sc=.78+.22*LK_back(x),rise=20*(1-LK_cl(x)*(2-LK_cl(x)));
  LK_box.style.opacity=LK_cl(x*3).toFixed(3);LK_box.style.transform=`translate(-50%,-50%) translateY(${rise.toFixed(1)}px) scale(${sc.toFixed(4)})`;
  let ai=-1;p.ws.forEach((w,j)=>{if(t>=w.s-.03)ai=j;});
  p.ws.forEach((w,j)=>{const s=LK_sp[j];if(!s)return;
    if(j===ai){const y=(t-(w.s-.03))/.16;s.style.color='#ffd91a';s.style.transform=`scale(${(1+.12*LK_back(y,2.6)).toFixed(4)})`;}
    else{s.style.color=key&&key.test(w.w)?'#ffab2e':'#fff';s.style.transform='none';}});
}

// ===== THE COUNTRY THAT DROWNED ITSELF (1672 Dutch Water Line) — shot table
const XP=X_P;let SHK=0;
function CAM(p,l,fov=46,o={}){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);const d=o.foc||Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.F.value=d;PU.K.value=o.blur??16;camera.updateProjectionMatrix();}
const mixA=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
const hit=(t,a,amp=.09,d=.45)=>t>=a&&t<a+d?amp*Math.pow(1-(t-a)/d,2):0;
// axe swing: 0 wound up, 1 chopped. chops at c
const chopSw=(t,cs)=>{let s=.25*(1-cl(t/.5));for(const c of cs)s=Math.max(s,k(t,c-.16,c)*(1-k(t,c+.28,c+.9)));return s;};
// splash sprites (my own plunge splash)
const SPT=ctex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.55,'rgba(235,248,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
const SPL=Array.from({length:40},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:SPT,transparent:true,depthWrite:false}));s.visible=false;s.u=[rnd(),rnd(),rnd()];scene.add(s);return s;});
function splash(t,a,x,y,z,sz=1){const d=t-a;if(d<0||d>1.4)return;SPL.forEach(s=>{const an=s.u[0]*PI*2,v=(1.2+2.2*s.u[1])*sz,e=d*v;s.visible=true;s.position.set(x+Math.cos(an)*e*.7,y+(3.2*s.u[2]+1.2)*sz*d-4.9*d*d,z+Math.sin(an)*e*.7);const q=(.25+.5*s.u[2])*sz*(1+d);s.scale.set(q,q,1);s.material.opacity=Math.max(0,1-d/1.4)*.6;});}
// labels (max 3)
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('1672',50,24,92,11.8,13.4);label('100,000+',50,22,96,14.6,17.4,1);label('9,000',50,24,96,45.6,47.9,1);
// world state per time
function FL(t){if(t<4.29)return 0;if(t<5.79)return .08*k(t,4.3,5.79);if(t<8.35)return lerp(.08,.3,k(t,5.79,8.35));if(t<10.62)return lerp(.3,.9,k(t,8.35,10.62));if(t<11.69)return lerp(.9,1,k(t,10.62,11.6));if(t>=17.6&&t<21.44)return lerp(.15,1,k(t,17.9,21.2));return 1;}
function ICE(t){if(t<42.33||t>=58.01)return[0,0];if(t<45.42)return[k(t,42.8,44.8),0];if(t<53.44)return[1,0];const m=k(t,53.6,55.5);return[1-m,m];}
function BRK(t){return[t<4.29?(t<.9?0:t<2.75?.08:t<3.95?.16:.26)+.02*k(t,3.95,4.25):lerp(.3,1,k(t,4.29,5.4)),t<6.3?0:lerp(.08,1,k(t,6.3,7.0)),t<7.3?0:lerp(.08,1,k(t,7.3,8.0))];}
function MOODT(t){return t<37.29?'day':t<42.33?'gold':t<58.01?'winter':t<62.05?'dusk':'day';}
// ===== shots [start, fn(t,d,u)]
const SH=[
 [0,(t,d,u)=>{ // A: the axe on the dike
  const P=XP.axeman,sw=chopSw(t,[.9,2.75,3.95]);pput(P,-.9,-2.3,{y:2.4});prun(P,t,[[0,'hips',{...X_axePose(sw),eyes:'angry',brow:'angry',mouthS:'teeth',mouth:.5,sweat:t>2.5?1:0}]]);X_axe(P,sw);
  SHK=hit(t,.9,.06)+hit(t,2.75,.07)+hit(t,3.95,.09);CAM(mixA([-6.6,3.5,3.4],[-5.2,3.3,2.4],ez(u)),[-.5,2.9,-1.3],46);}],
 [4.29,(t,d,u)=>{ // B: water bursts through
  const P=XP.axeman;pput(P,lerp(.4,.9,k(t,4.3,4.7)),lerp(-3.4,-4.6,k(t,4.3,4.7)),{y:2.4});prun(P,t,[[0,'scared',{eyes:'wide',mouthS:'O',mouth:.9,sweat:1}]]);
  SHK=hit(t,4.32,.12,.7);CAM(mixA([-10.5,2.6,5.2],[-8.6,2.8,4.2],ez(u)),[0,2,-.8],50);}],
 [5.79,(t,d,u)=>{ // C: next dike broke, and the next
  SHK=hit(t,6.32,.05)+hit(t,7.32,.05);CAM([-26,20,lerp(30,86,ez(u))],[0,1,lerp(66,136,ez(u))],50,{blur:4});}],
 [8.35,(t,d,u)=>{ // D: whole country flooding
  CAM(mixA([-72,44,-38],[-66,52,-20],ez(u)),[-28,0,lerp(46,56,u)],52,{blur:3});}],
 [10.62,(t,d,u)=>{ // D2: on purpose
  const P=XP.axeman;pput(P,0,5,{y:2.4});prun(P,t,[[0,'hips',{...X_axePose(.15),eyes:'smug',smirk:1,brow:'up'}]]);X_axe(P,.15);
  const z=pop(t,10.62,.35);CAM(mixA([2.8,3.6,-2.6],[1.9,3.5,-.6],z),[0,3.5,5],40,{foc:Math.hypot(2,0,6.5)});}],
 [11.69,(t,d,u)=>{ // E: 1672, the French marching
  X_ARMY.set(t,{x:-176,z:60,y:.4,rows:12,cols:20,yaw:PI/2,march:1.25,t0:11.69,state:'march'});
  const fx=-176+1.25*(t-11.69);const P=XP.frenchOff;pput(P,fx+4,60.5,{y:.4});prun(P,t,[[0,'hips',{walk:1,dir:1,eyes:'smug',smirk:1}]]);
  CAM([fx+13,1.05,lerp(66,63,u)],[fx+2,1.9,60],46);}],
 [14.2,(t,d,u)=>{ // F: 100,000 — crane reveal
  X_ARMY.set(t,{x:-176,z:60,y:.4,rows:12,cols:20,yaw:PI/2,march:1.25,t0:11.69,state:'march',blocks:[{dx:-34,dz:0},{dx:34,dz:0},{dx:0,dz:-26},{dx:-34,dz:-26},{dx:34,dz:-26}]});
  CAM(mixA([-150,3,96],[-138,38,112],ez(u)),[-176,0,58],50,{blur:3});}],
 [17.6,(t,d,u)=>{ // G: the Dutch army is tiny — they fight with water
  [['dutchOff',-.6,30],['farmer1',.8,31.4],['farmer2',-.2,32.6]].forEach(([n,x,z],i)=>{const P=XP[n];pput(P,x,z,{y:2.4,s:1});prun(P,t,[[0,i?'down':'chin',{eyes:'sad',brow:'sad',smile:-.4}],[19.6,i?'point':'fist',{eyes:'open',brow:'up',mouth:.4}]],{ph:i});});
  CAM(mixA([-5.2,3.4,28.6],[-24,16,14],ez(u)),mixA([0,3.4,31.2],[-10,1,34],ez(u)),48,{blur:t<19.6?16:6});}],
 [21.44,(t,d,u)=>{ // H: not deep. knee deep
  const P=XP.axeman;pput(P,-30,30);prun(P,t,[[0,'shrug',{eyes:'open',brow:'up',mouth:.3}],[22.5,'point',{eyes:'happy',smile:.6}]]);
  CAM(mixA([-26.5,.85,34.4],[-27.4,1.05,33.4],ez(u)),[-30,.9,30],42);}],
 [23.4,(t,d,u)=>{ // I: too deep to march, too shallow for boats, a ditch
  const x=-88+1.1*(t-23.4),pl=k(t,28.8,29.5);const A=XP.french1,B=XP.french2;
  pput(A,Math.min(x,-82.2),58,{y:-1.3*pl});prun(A,t,[[0,'scared',{walk:1,dir:1,eyes:'wide',sweat:1,mouthS:'wavy'}],[28.8,'scared',{eyes:'wide',mouthS:'O',mouth:1}]]);
  pput(B,x-2.6,56.2);prun(B,t,[[0,'scared',{walk:1,dir:1,eyes:'wide',sweat:1}],[29,'scared',{eyes:'wide',mouthS:'O',mouth:.8}]],{ph:1});
  splash(t,28.85,-81.4,.5,59.2,.4);SHK=hit(t,28.85,.06);CAM([Math.min(x,-82.2)+5.2,1.5,lerp(61.6,60.6,u)],[Math.min(x,-82.2),.95,57.6],44);}],
 [30.18,(t,d,u)=>{ // J: farmers grab guns
  const g=t>=31.81;[['farmer1',-21.2,18],['farmer2',-18.6,18.8],['wife',-19.9,16.4]].forEach(([n,x,z],i)=>{const P=XP[n];pput(P,x,z);
   if(n==='wife')prun(P,t,[[0,'fork',{eyes:'angry',brow:'angry',smile:-.5}]],{ph:2});
   else{prun(P,t,[[0,'cross',{eyes:'angry',brow:'angry',smile:-.5}],[31.81+i*.2,'hips',{...X_musketPose('port'),eyes:'angry',brow:'angry',mouthS:'teeth',mouth:.4}]],{ph:i});if(t>=31.81+i*.2)X_musket(P,'port');}});
  SHK=hit(t,31.85,.04);CAM(mixA([-14.2,2.0,24.6],[-15.4,2.1,23.2],ez(u)),[-20,1.3,17.6],46);}],
 [34.49,(t,d,u)=>{ // K: French reach the water's edge — and stop
  if(t<36.4)X_ARMY.set(t,{x:-115.4,z:60,y:.4,rows:12,cols:22,yaw:PI/2,march:1.25,t0:34.49,state:'march'});
  else X_ARMY.set(t,{x:-113,z:60,y:.4,rows:12,cols:22,yaw:PI/2,state:'stop',t0:36.4});
  SHK=hit(t,36.4,.07,.6);CAM(mixA([-93,1.5,67],[-95,2,65],ez(u)),[-113,1.8,60],44);}],
 [37.29,(t,d,u)=>{ // L: for months, staring
  X_ARMY.set(t,{x:-113,z:60,y:.4,rows:12,cols:22,yaw:PI/2,state:'stand',blocks:[{dx:-36,dz:-8},{dx:34,dz:-6}]});
  const P=XP.frenchOff;pput(P,-109.4,56,{y:1.1});prun(P,t,[[0,'lookout',{eyes:'open',brow:'sad',smile:-.2}]]);
  CAM(mixA([-104.4,2.1,54],[-84,15,34],ez(u)),mixA([-109.5,2.6,56.2],[-112,1,58],ez(u)),46,{blur:t<39.5?16:5});}],
 [42.33,(t,d,u)=>{ // M: winter, it froze solid
  CAM(mixA([-62,3.2,84],[-54,9,76],ez(u)),mixA([-20,5,54],[-18,7,52],ez(u)),48,{blur:6});
  SHK=hit(t,44.6,.03);}],
 [45.42,(t,d,u)=>{ // N: 9,000 onto the ice. Closer. Closer.
  X_ARMY.set(t,{x:-74,z:60,y:.5,rows:10,cols:22,yaw:PI/2,march:1.35,t0:45.42,state:'march',blocks:[{dx:-33,dz:-6},{dx:33,dz:-4}]});
  const fx=-74+1.35*(t-45.42),z=pop(t,48.74,.25)*.5+pop(t,49.53,.25)*.5;
  CAM([fx+lerp(16,10,z),lerp(1.2,1.5,z),lerp(64,61.5,z)],[fx,2,60],lerp(52,40,z));}],
 [50.48,(t,d,u)=>{ // O: they reached Woerden
  X_ARMY.set(t,{x:-15,z:298,y:.5,rows:10,cols:18,yaw:PI/2,march:.6,t0:50.48,state:'march'});
  CAM(mixA([-48,5,286],[-40,9,290],ez(u)),[57,18,300],44,{foc:60,blur:6});}],
 [52.29,(t,d,u)=>{ // O2: one more day
  const P=XP.frenchOff;pput(P,-14,296,{y:.5});prun(P,t,[[0,'hips',{eyes:'smug',smirk:1,brow:'up'}]]);
  X_ARMY.set(t,{x:-26,z:312,y:.5,rows:6,cols:12,yaw:PI/2,state:'stand'});
  CAM(mixA([-19.6,1.75,291.6],[-18.4,1.9,292.6],ez(u)),[-14,2,296],38,{blur:18});}],
 [53.44,(t,d,u)=>{ // P: the thaw — slush — turned back
  const sk=k(t,53.7,55.6);X_ARMY.set(t,t<56.54?{x:-56,z:62,y:lerp(.5,.15,sk),rows:10,cols:22,yaw:PI/2,state:'stand'}:{x:-56,z:62,y:.15,rows:10,cols:22,yaw:PI/2,march:1.1,state:'retreat',t0:56.54});
  const P=XP.french1;pput(P,-49,58.6,{y:lerp(.5,0,sk)});prun(P,t,[[0,'scared',{eyes:'wide',sweat:1,mouthS:'wavy'}],[54.8,'scared',{eyes:'wide',mouthS:'O',mouth:1,tears:1}]]);
  SHK=hit(t,53.62,.08,.7);CAM(mixA([-48.4,1.5,64.2],[-42,17,78],ez(k(t,55.6,58))),mixA([-49,1.3,58.6],[-58,0,60],ez(k(t,55.6,58))),46,{blur:t<55.6?16:5});}],
 [58.01,(t,d,u)=>{ // Q: the country that drowned its own land never sank
  [['axeman',-.74,46.06],['wife',-.48,47.64]].forEach(([n,x,z],i)=>{const P=XP[n];pput(P,x,z,{y:2.4});prun(P,t,[[0,i?'laugh':'hips',{eyes:'happy',smile:.8}]],{ph:i});});
  CAM(mixA([3.6,3.4,43.4],[8,7.5,39],ez(u)),mixA([-.3,3.4,46.6],[-12,2,52],ez(u)),46,{blur:t<60?16:6});}],
 [62.05,(t,d,u)=>{ // R: question — loops back to A
  const P=XP.axeman;pput(P,.4,-17.4,{y:2.4});prun(P,t,[[0,'point',{eyes:'open',brow:'up',smile:.4,mouth:.3}]]);
  CAM(mixA([.1,3.55,-12.6],[-.4,3.7,-11.6],ez(u)),[.4,3.35,-17.4],44);}],
];
const FIN=64.75,CUTS=SH.map(s=>s[0]).slice(1);
const KEYW=/axe|dike|purpose|1672|100,000|tiny|water|Knee|ditch|guns|stopped|months|froze|ice|Closer|Woerden|day|thaw|slush|back|sank|drowned/;
LK_capInit(words,{size:84});
function update(t){
  X_hideAll();SPL.forEach(s=>s.visible=false);
  W_mood(MOODT(t));{const w=MOODT(t)==='winter';PU.BLM.value=w?.4:.75;PU.EXP.value=w?.98:1.07;}const[ic,sl]=ICE(t);W_FLOOD.set(FL(t),ic,sl);BRK(t).forEach((f,i)=>W_BREACH[i].set(f,t));
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=i+1<SH.length?SH[i+1][0]:FIN;SHK=0;
  SH[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();SH[i][1](t,t-a,cl((t-a)/(b-a)));
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK;camera.position.y+=Math.cos(t*83)*SHK;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const dd=t-c,w=1-Math.abs(dd)/.13;if(w>0){if(j%3===2)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((dd<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();W_tick(t);
  LK_capTick(t,{key:KEYW,y:68,yAt:t=>t>=52.29&&t<53.44?82:null});
  if(W_GROUPS.cows)W_GROUPS.cows.visible=t<42.33;
  for(const o of LBL){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
}
window.renderAt=t=>{PU.time.value=t;update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[.9,'thud'],[2.75,'thud'],[3.95,'thud'],[4.32,'splash'],[6.32,'splash'],[7.32,'splash'],[10.66,'pop'],[28.85,'splash'],[31.85,'clank'],[36.4,'thud'],[44.6,'creak'],[48.76,'pop'],[49.55,'pop'],[53.62,'creak'],[62.1,'ding']];
document.getElementById('bg')?.remove();document.getElementById('glow')?.remove();
window.STAT=()=>renderer.info.render;window.ready=true;
