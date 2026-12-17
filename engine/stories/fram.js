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
const RT=new THREE.WebGLRenderTarget(W,H,{samples:+(QS.get('aa')??4),type:THREE.HalfFloatType,depthTexture:new THREE.DepthTexture(W,H,THREE.UnsignedIntType)});
const PU={tC:{value:RT.texture},tD:{value:RT.depthTexture},F:{value:6},K:{value:16},MX:{value:15},n:{value:.15},f:{value:900},whip:{value:new THREE.Vector2()},tint:{value:new THREE.Color(1,1,1)},zoom:{value:0},EI:{value:0}};
const pscene=new THREE.Scene(),pcam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
pscene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:PU,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
varying vec2 v;uniform sampler2D tC,tD;uniform float F,K,MX,n,f,zoom,EI;uniform vec2 whip;uniform vec3 tint;
float D(vec2 p){float z=texture2D(tD,p).x*2.-1.;return 2.*n*f/(f+n-z*(f-n));}
float coc(float d){float e=abs(d-F)/d;e=max(0.,e-.10);return min(MX,e*K);}
void main(){vec3 c=texture2D(tC,v).rgb;float d0=D(v),r=coc(d0);vec2 px=vec2(1./1080.,1./1920.);
 vec2 wv=whip+(v-.5)*zoom;float wl=length(wv);
 if(wl>.002){vec3 s=vec3(0.);for(int i=0;i<14;i++)s+=min(texture2D(tC,v+wv*(float(i)/13.-.5)).rgb,vec3(1.5));c=s/14.;}
 else if(r>.8){vec3 s=c;float w=1.;for(int i=1;i<=18;i++){float a=float(i)*2.39996,q=sqrt(float(i)/18.)*r;vec2 o=vec2(cos(a),sin(a))*q*px;float d=D(v+o),m=coc(d);float ww=(d>d0-.5||m>=q)?1.:0.;ww*=m>q*.6?1.:.15;vec3 x=min(texture2D(tC,v+o).rgb,vec3(1.6));s+=x*ww;w+=ww;}c=s/w;}
 if(EI>0.){vec2 q=px*2.;float g=max(max(abs(D(v+vec2(q.x,0.))-d0),abs(D(v-vec2(q.x,0.))-d0)),max(abs(D(v+vec2(0.,q.y))-d0),abs(D(v-vec2(0.,q.y))-d0)))/d0;
  float e=smoothstep(.035,.09,g)*EI*(1.-smoothstep(1.5,6.,r))*(1.-smoothstep(70.,260.,d0))*step(wl,.002);c=mix(c,vec3(.03,.022,.018),e);}
 c*=tint;c=mix(c,vec3(1.)-.15*exp(-(c-.85)/.15),step(.85,c));
 float L=dot(c,vec3(.2,.7,.1));c=mix(vec3(L),c,1.18);c=max(c,0.);
 c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c=mix(c,c*c*(3.-2.*c),.18);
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

// ===== textures
const speck=(x,w,h,n,cols,r0,r1,a0,a1)=>{for(let i=0;i<n;i++){x.fillStyle=cols[Math.floor(rnd()*cols.length)];x.globalAlpha=a0+rnd()*(a1-a0);x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(r0,r1),R(r0,r1)*.7,rnd()*3,0,7);x.fill();}x.globalAlpha=1;};
const TX={
 grass:ctex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);speck(x,w,h,90,['#dfe8b8','#c2d690','#eef2cf'],20,60,.15,.35);for(let i=0;i<2600;i++){x.strokeStyle=['rgba(90,130,40,.35)','rgba(240,250,190,.4)','rgba(60,100,30,.3)'][i%3];x.lineWidth=1.5;const a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+R(-4,4),b-R(5,14));x.stroke();}},[1,1]),
 ballast:ctex(512,512,(x,w,h)=>{x.fillStyle='#8b8074';x.fillRect(0,0,w,h);for(let i=0;i<1500;i++){const v=R(105,200);x.fillStyle=`rgb(${v},${v*.94},${v*.86})`;x.strokeStyle='rgba(50,40,34,.6)';x.lineWidth=1.5;x.beginPath();const a=rnd()*w,b=rnd()*h,r=R(5,12);for(let q=0;q<6;q++)x.lineTo(a+Math.cos(q*1.05)*r*R(.7,1.1),b+Math.sin(q*1.05)*r*R(.7,1.1));x.closePath();x.fill();x.stroke();}},[1,1]),
 brick:ctex(512,512,(x,w,h)=>{x.fillStyle='#d9c9b4';x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let q=-1;q<9;q++){const v=R(.82,1.08);x.fillStyle=`rgb(${176*v},${86*v},${62*v})`;x.fillRect(q*64+(r%2)*32+2,r*32+2,60,27);}},[1,1]),
 stone:ctex(256,256,(x,w,h)=>{x.fillStyle='#cfc3ae';x.fillRect(0,0,w,h);for(let a=0;a<4;a++)for(let b=0;b<4;b++){const v=R(.9,1.06);x.fillStyle=`rgb(${212*v},${201*v},${180*v})`;x.fillRect(a*64+2,b*64+2,60,60);}speck(x,w,h,200,['#9a8c76','#f2ead8'],1,3,.2,.5);},[1,1]),
 tiles:ctex(256,256,(x,w,h)=>{x.fillStyle='#4e5a6b';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=-1;q<9;q++){const v=R(.85,1.15);x.fillStyle=`rgb(${92*v},${106*v},${128*v})`;x.beginPath();x.roundRect(q*32+(r%2)*16+1,r*32,30,30,[0,0,9,9]);x.fill();}},[1,1]),
 wood:ctex(256,256,(x,w,h)=>{x.fillStyle='#8a5c36';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle=`rgba(50,28,12,${R(.1,.3)})`;x.fillRect(0,rnd()*h,w,R(1,3));}for(let i=0;i<4;i++){x.fillStyle='rgba(35,18,8,.7)';x.fillRect(0,i*64,w,4);}},[1,1]),
 leaf:ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);speck(x,w,h,200,['#b9d48a','#8fb85c'],5,12,.3,.6);speck(x,w,h,200,['#f7ffdc'],3,8,.3,.7);speck(x,w,h,90,['#5f8a3c'],4,9,.25,.5);},[3,3]),
};
const rep=(t,a,b)=>{const c=t.clone();c.wrapS=c.wrapT=THREE.RepeatWrapping;c.repeat.set(a,b);c.needsUpdate=true;return c;};
// ===== sky + far hills (follow the camera)
const FARG=G(scene);
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,.3,1)},sc:{value:new THREE.Color()}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;uniform vec3 a,b,c,sd,sc;void main(){float y=d.y;vec3 q=mix(c,b,smoothstep(0.,.22,y));q=mix(q,a,smoothstep(.18,.75,y));float s=max(0.,dot(normalize(d),normalize(sd)));q+=sc*(pow(s,40.)*.5+pow(s,700.)*1.6+pow(s,6.)*.18);gl_FragColor=vec4(q,1.);}'});
FARG.add(new THREE.Mesh(new THREE.SphereGeometry(800,32,20),skyM));
const cloudT=[0,1,2].map(()=>ctex(512,256,(x,w,h)=>{const cs=[];for(let i=0;i<24;i++){const u=rnd();cs.push([60+u*390,190-Math.sin(u*PI)*R(0,95),R(24,58)*(.5+.6*Math.sin(u*PI))]);}
  x.save();x.beginPath();x.rect(0,0,w,218);x.clip();for(const[dy,col]of[[0,'#c3d3ee'],[-10,'#e6eefb'],[-20,'#ffffff']]){x.fillStyle=col;for(const[a,b,r]of cs){x.beginPath();x.arc(a+dy*.5,b+dy,r*(1+dy*.012),0,7);x.fill();}}x.restore();}));
const CL=[];for(let i=0;i<22;i++){const a=i/22*2*PI+R(-.1,.1),r=R(430,640),m=new THREE.Mesh(new THREE.PlaneGeometry(1,.5),new THREE.MeshBasicMaterial({map:cloudT[i%3],transparent:true,depthWrite:false,fog:false}));const s=R(110,230);m.scale.set(s,s,1);m.position.set(Math.sin(a)*r,R(70,230),Math.cos(a)*r);m.lookAt(0,20,0);FARG.add(m);CL.push(m);}
const hillM=[0x6f9fb8,0x86b08e,0x7fae62].map(c=>new THREE.MeshBasicMaterial({color:c,fog:false}));
[[620,60,0],[520,38,1],[420,22,2]].forEach(([r,hh,i])=>{const s=[],n=180,pos=[],p1=R(0,6),p2=R(0,6);for(let j=0;j<=n;j++){const a=j/n*2*PI,y=hh*(.45+.3*Math.sin(a*7+p1)+.2*Math.sin(a*17+p2)+.08*Math.sin(a*41));pos.push(Math.sin(a)*r,-20,Math.cos(a)*r,Math.sin(a)*r,y,Math.cos(a)*r);if(j<n)s.push(j*2,j*2+2,j*2+1,j*2+1,j*2+2,j*2+3);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(s);const m=new THREE.Mesh(g,hillM[i]);m.material.side=THREE.DoubleSide;m.frustumCulled=false;FARG.add(m);});
// ===== countryside tile: 80 m long, repeats along the track. x<0 = platform side
const TL=80,TILES=[],XB=4.6;          // XB = second track
const hgt=(x,z)=>{const d=Math.max(0,Math.abs(x)-22),q=cl(d/60);return q*q*(9+5*Math.sin(z*2*PI/TL+x*.04)+3*Math.sin(2*z*2*PI/TL+x*.09))*(x<0?1:1.25)+(d>0?.25*Math.sin(x*.3)*Math.sin(z*4*PI/TL):0);};
const tileParts=[],leftParts=[];   // [geometry, material, instancedMatrix, colours, shadow]
{ // ground
 const g=new THREE.PlaneGeometry(400,TL,120,20);g.rotateX(-PI/2);const p=g.attributes.position,col=[],c=new THREE.Color();
 const F=[0x8fc04a,0x7ab23e,0xa9cf5a,0xd9c65a,0x6fa63c,0xb7d468];
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)+TL/2;p.setZ(i,z);p.setY(i,hgt(x,z));const fx=Math.floor(x/34+100),fz=Math.floor(z/40);c.setHex(Math.abs(x)<26?0x86bb45:F[(fx*7+fz%2*3)%6]);if(z<=0||z>=TL)c.setHex(Math.abs(x)<26?0x86bb45:F[(fx*7)%6]);col.push(c.r,c.g,c.b);}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();tileParts.push([g,LM(0xffffff,{vertexColors:true,map:rep(TX.grass,90,18)})]);}
{ // track bed, sleepers, rails
 const bl=LM(0xffffff,{map:rep(TX.ballast,1.6,18)});for(const x of[0,XB]){const sh=new THREE.Shape([[-2.1,0],[-1.5,.22],[1.5,.22],[2.1,0]].map(q=>new THREE.Vector2(...q)));const g=new THREE.ExtrudeGeometry(sh,{depth:TL,bevelEnabled:false});const uv=g.attributes.uv,ps=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,ps.getX(i)/2,ps.getZ(i)/TL);g.translate(x,0,0);tileParts.push([g,bl]);}
 const b=new Bld(),st=GL(0xb9bec6,.25,.7),dk=LM(0x5a4636),slp=LM(0x6a4a32,{map:TX.wood});for(const x of[0,XB]){for(const s of[-.72,.72]){b.box(.09,.07,TL,st,[x+s,.43,TL/2]);b.box(.05,.14,TL,dk,[x+s,.34,TL/2]);}for(let i=0;i<TL/.8;i++)b.box(2.5,.13,.26,slp,[x,.24,i*.8+.4]);}
 for(const[g,m]of b.geos())tileParts.push([g,m]);}
const inst=(list,n,geo,mat,fn,o={})=>{const mats=[],cols=[];for(let i=0;i<n;i++){const r=fn(i);if(!r)continue;const[x,y,z,s,ry,c,sy]=r;mats.push(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry||0,o.tilt?R(-o.tilt,o.tilt):0)),new THREE.Vector3(s,s*(sy||1),s)));cols.push(new THREE.Color(c??0xffffff));}list.push([geo,mat,mats,cols,o.sh]);};
// grass blades: tuft of 5 triangles
{const pos=[],nor=[],col=[];for(let i=0;i<6;i++){const a=i*1.05,r=R(.02,.14),x=Math.cos(a)*r,z=Math.sin(a)*r,h=R(.25,.5),w=.035,lx=R(-.14,.14),lz=R(-.1,.1);pos.push(x-w*Math.sin(a),0,z+w*Math.cos(a),x+w*Math.sin(a),0,z-w*Math.cos(a),x+lx,h,z+lz);for(let q=0;q<3;q++)nor.push(0,1,0);col.push(.55,.6,.5,.55,.6,.5,1.1,1.1,.9);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 const m=LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide});const gc=()=>[0x7fb83a,0x93c94a,0x6aa534,0xa8d455][Math.floor(rnd()*4)];
 inst(tileParts,2600,g,m,()=>{const x=rnd()<.5?R(6.9,16):R(1.95,2.65);return[x,0,R(0,TL),R(.7,1.5),R(0,6),gc()];});inst(leftParts,2600,g,m,()=>[-2.1-Math.pow(rnd(),1.5)*13,0,R(0,TL),R(.7,1.6),R(0,6),gc()]);
 // flowers
 const fb=new Bld(),pt=LM(0xffffff),ye=LM(0xffc933);for(let i=0;i<6;i++)fb.a(new THREE.CircleGeometry(.05,7),pt,[Math.cos(i*1.05)*.06,.36,Math.sin(i*1.05)*.06],[-PI/2+.3,0,0]);fb.sph(.035,ye,[0,.37,0]);
 const fs=fb.geos();for(const[ge,ma]of fs){ma.side=THREE.DoubleSide;const s0=seed;seed=991;inst(leftParts,420,ge,ma,()=>{const c=Math.floor(R(0,9));return[-2.5+Math.cos(c*2)*1-R(0,9),R(-.08,.08),R(0,TL),R(.9,1.6),R(0,6),ma===pt?[0xff4b4b,0xffffff,0xff8fc0,0xb68cff][c%4]:0xffffff];});seed=1991;inst(tileParts,260,ge,ma,()=>{const c=Math.floor(R(0,9));return[R(7,14),R(-.08,.08),R(0,TL),R(.9,1.6),R(0,6),ma===pt?[0xff4b4b,0xffffff,0xffd24a,0xb68cff][c%4]:0xffffff];});seed=s0;}}
// trees
function treeGeo(n,kind){const gs=[],c=new THREE.Color();for(let i=0;i<n;i++){const r=kind?R(.55,.8)*(1-i/n*.55):R(.75,1.25),g=new THREE.IcosahedronGeometry(r,3);const p=g.attributes.position,q=kind?[R(-.1,.1),1.3+i*.75,R(-.1,.1)]:[R(-1.1,1.1),R(2.1,3.7),R(-1.1,1.1)];for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),f=1+.13*Math.sin(x*9+i)*Math.sin(y*8)*Math.sin(z*9+2);p.setXYZ(j,x*f,y*f,z*f);}g.computeVertexNormals();g.translate(...q);const col=[];for(let j=0;j<p.count;j++){const v=cl((p.getY(j)-1)/(kind?4:3.6)),k2=.55+.5*v;c.setRGB(k2*(.95+.1*v),k2,k2*.75);col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gs.push(g);}return mergeGeometries(gs);}
const leafM=LM(0xffffff,{vertexColors:true,map:TX.leaf}),trunkG=new THREE.CylinderGeometry(.13,.26,2.6,9).translate(0,1.2,0),trunkM=LM(0x6b4a30);
const T1=treeGeo(7,0),T2=treeGeo(7,0),T3=treeGeo(5,1);
const TC=[0x6fae3a,0x86c24a,0x5f9c36,0x9ccc55,0x79b040];
const forest=(list,n,xf)=>{[T1,T2,T3].forEach((tg,q)=>{const P=[];for(let i=0;i<n;i++){const x=xf(),z=R(0,TL);P.push([x,hgt(x,z)-.1,z,R(.9,1.7),R(0,6),TC[Math.floor(rnd()*5)]]);}inst(list,n,tg,leafM,i=>P[i],{sh:1});inst(list,n,trunkG,trunkM,i=>[...P[i].slice(0,5),0xffffff],{sh:1});});};
forest(leftParts,3,()=>R(-9,-15));forest(tileParts,4,()=>R(11.5,22));forest(tileParts,12,()=>R(26,95));forest(tileParts,12,()=>R(-95,-24));
const bushG=treeGeo(5,0).translate(0,-2,0);inst(leftParts,12,bushG,leafM,()=>[R(-8.2,-13),0,R(0,TL),R(.35,.6),R(0,6),TC[Math.floor(rnd()*5)]],{sh:1});inst(tileParts,10,bushG,leafM,()=>[R(9,12),0,R(0,TL),R(.4,.7),R(0,6),TC[Math.floor(rnd()*5)]],{sh:1});
// fences + telegraph poles
{const b=new Bld(),w=LM(0xd9c3a0,{map:TX.wood});for(let i=0;i<TL/2;i++){b.box(.14,1.1,.14,w,[0,.55,i*2+1]);}for(const y of[.45,.85])b.box(.06,.12,TL,w,[0,y,TL/2]);for(const[g,m]of b.geos()){leftParts.push([g.clone().translate(-7.2,0,0),m,null,null,1]);tileParts.push([g.clone().translate(9,0,0),m,null,null,1]);}
 const t=new Bld(),pw=LM(0x6a4a30),wi=LM(0x2a2622),ins=LM(0xe8f2f0);for(let i=0;i<4;i++){const z=i*20+10;t.cyl(.09,.13,6.4,pw,[7.7,3.2,z]);for(const y of[5.6,6.1]){t.box(1.5,.1,.1,pw,[7.7,y,z]);for(const s of[-.65,-.3,.3,.65])t.cyl(.04,.05,.16,ins,[7.7+s,y+.12,z]);}
  for(const y of[5.78,6.28])for(const s of[-.65,.65])for(let j=0;j<5;j++){const sag=q=>-.45*Math.sin(q*PI);const u0=j/5,u1=(j+1)/5,y0=y+sag(u0),y1=y+sag(u1);t.box(.025,.025,4.02,wi,[7.7+s,(y0+y1)/2,z+(u0+u1)*10],[-Math.atan2(y1-y0,4),0,0]);}}for(const[g,m]of t.geos())tileParts.push([g,m,null,null,1]);}
// cottages on the hills
const winT=ctex(128,128,(x,w,h)=>{x.fillStyle='#fff8e8';x.fillRect(0,0,w,h);x.fillStyle='#3e5878';x.fillRect(12,12,104,104);x.fillStyle='#8fb4d4';x.fillRect(16,16,96,40);x.fillStyle='#fff8e8';x.fillRect(60,8,8,112);x.fillRect(8,60,112,8);});
function house(b,x,y,z,s,wall,roof,ry=0){const c=Math.cos(ry),n=Math.sin(ry),q=(a,h,d)=>[x+(a*c+d*n)*s,y+h*s,z+(-a*n+d*c)*s];b.box(4*s,2.6*s,3*s,wall,q(0,1.3,0),[0,ry,0]);const sh=new THREE.Shape([new THREE.Vector2(-1.9,0),new THREE.Vector2(0,1.7),new THREE.Vector2(1.9,0)]);b.a(new THREE.ExtrudeGeometry(sh,{depth:4.5,bevelEnabled:false}).translate(0,0,-2.25),roof,q(0,2.55,0),[0,ry+PI/2,0],[s,s,s]);b.box(.5*s,1.4*s,.5*s,MAT.brick,q(1.2,4,.4),[0,ry,0]);
  for(const a of[-1.2,1.2])for(const d of[1.51,-1.51])b.a(new THREE.PlaneGeometry(.8,.8),MAT.win,q(a,1.5,d),[0,ry+(d<0?PI:0),0],[s,s,s]);b.box(.8*s,1.6*s,.1*s,MAT.door,q(0,.8,1.5),[0,ry,0]);}
const MAT={brick:LM(0xffffff,{map:TX.brick}),win:LM(0xffffff,{map:winT}),door:LM(0x2f6b4f),cream:LM(0xfff0d4),slate:LM(0xffffff,{map:rep(TX.tiles,.5,.5)}),thatch:LM(0xc9a052),stone:LM(0xffffff,{map:TX.stone})};
{const b=new Bld();for(const[x,z,s,w,r,ry]of[[-38,22,1.5,MAT.cream,MAT.thatch,.5],[-46,34,1.4,MAT.brick,MAT.slate,-.3],[-33,60,1.3,MAT.cream,MAT.slate,1],[30,40,1.4,MAT.brick,MAT.slate,-1.2],[38,14,1.5,MAT.cream,MAT.thatch,-.6]])house(b,x,hgt(x,z)-.4,z,s,w,r,ry);
 {const x=-52,z=50,y=hgt(x,z)-.5;b.box(3.4,9,3.4,MAT.stone,[x,y+4.5,z]);b.a(new THREE.ConeGeometry(2.6,6,4),MAT.slate,[x,y+12,z],[0,PI/4,0]);b.box(4,4.5,9,MAT.stone,[x,y+2,z+6]);}
 for(const[g,m]of b.geos())tileParts.push([g,m,null,null,1]);}
// sheep
const sheepB=new Bld();{const wl=LM(0xfaf5ea),bk=LM(0x2c2622);sheepB.sph(.36,wl,[0,.76,0],[.9,.8,1.35]);for(let i=0;i<46;i++){const a=i*2.4,y=-.8+1.7*i/46,q=Math.sqrt(Math.max(.05,1-y*y));sheepB.sph(R(.1,.14),wl,[Math.cos(a)*q*.32,.78+y*.27,Math.sin(a)*q*.46]);}sheepB.sph(.19,bk,[0,.92,.62],[.8,1,1.2]);for(const s of[-1,1]){sheepB.sph(.07,bk,[s*.2,.98,.56],[1.6,.5,.8]);sheepB.sph(.045,wl,[s*.075,1.0,.8]);sheepB.sph(.022,bk,[s*.078,1.0,.84]);for(const z of[-.28,.28])sheepB.cyl(.05,.05,.5,bk,[s*.16,.25,z]);}sheepB.sph(.18,wl,[0,1.1,.5]);}
for(const[g,m]of sheepB.geos()){const s0=seed;seed=4242;inst(tileParts,14,g,m,()=>{const x=rnd()<.5?R(-34,-22):R(15,30),z=R(0,TL);return[x,hgt(x,z),z,1.3,R(0,6)];},{sh:1});seed=s0;}
for(let i=0;i<6;i++){const g=G(scene),L=G(g);for(const[par,list]of[[g,tileParts],[L,leftParts]])for(const[geo,mat,ms,cs,sh]of list){let m;if(ms){m=new THREE.InstancedMesh(geo,mat,ms.length);ms.forEach((q,j)=>{m.setMatrixAt(j,q);m.setColorAt(j,cs[j]);});m.frustumCulled=true;m.computeBoundingSphere();}else m=new THREE.Mesh(geo,mat);m.castShadow=!!sh;m.receiveShadow=true;par.add(m);}TILES.push({g,L});}
let tileOff=-1;
function world(){const cz=camera.position.z,d=new THREE.Vector3();camera.getWorldDirection(d);const i0=Math.floor(cz/TL)+(d.z>0?-1:-4);TILES.forEach((T,j)=>{const n=i0+j;T.g.position.z=n*TL;T.L.visible=!STNS.some(s=>s.n===n);});FARG.position.set(camera.position.x,0,cz);}
const STNS=[];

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

// ===================== SET LIBRARY CORE (work/sets/lib.js) =====================
// Built on the train engine (a_head.js real camera + c_world.js textures/trees). Every set is a whole lit world:
// its own sky (gradient, sun/moon, stars, two moving cloud layers, far ranges in haze), light, fog, weather and dense ground.
// API:  defSet(name,info,build)  ->  set   |  useSet(name) builds on first use, hides everything else, applies the look
//       set.cams = {name:[p0,p1,look0,look1,fov,blur]} (local coords)  |  set.spots = {name:[x,y,z]}  |  set.tick=(t)=>{}
//       info: {mood:{...LOOK}, sky:{...}, weather:'snow'|'rain'|'dust'|'leaves'|'fireflies'|'bubbles'|'embers'|null, pal:[...], desc:''}
const SETS={},SETL=[];let CURSET=null;
const hashS=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%2147483646;return h+1;};
const hx=c=>new THREE.Color(c);
function defSet(name,info,build){const s={name,info,o:info.o||[0,0,0],g:G(scene,info.o||[0,0,0]),built:0,build,cams:{},spots:{},tick:null,sky:null,wx:null};s.g.visible=false;SETS[name]=s;SETL.push(s);return s;}
function useSet(name){for(const s of SETL){s.g.visible=false;if(s.sky)s.sky.visible=false;}CURSET=null;
 if(typeof TILES!=='undefined'){TILES.forEach(T=>T.g.visible=!name);STNS.forEach(q=>q.g.visible=!name);FARG.visible=!name;}
 if(!name)return null;const s=SETS[name];
 if(!s.built){const s0=seed;seed=hashS(name);s.sky=skyDome(s.info.sky||{});s.build(s,s.g);if(s.info.weather)s.wx=weather(s.info.weather,s.info.wx||{});seed=s0;s.built=1;}
 s.g.visible=true;s.sky.visible=true;CURSET=s;look(s.info.mood||{});return s;}
const W_=(s,p)=>[p[0]+s.o[0],p[1]+s.o[1],p[2]+s.o[2]];
// ---------- LOOK: lights, fog, grade ----------
const LOOK0={sun:0xfff0d0,si:2.7,sd:[-.55,.55,.6],h:1.55,hc:0xcfe6ff,hg:0x8f9a5a,fog:0xc6e2f2,fn:60,ff:420,tint:[1.02,1,.97],amb:0};
let SUNDIR=new THREE.Vector3(-.55,.55,.6).normalize(),SUNDIST=60;
function look(m){m={...LOOK0,...m};sun.color.setHex(m.sun);sun.intensity=m.si;SUNDIR.set(...m.sd).normalize();hemi.intensity=m.h;hemi.color.setHex(m.hc);hemi.groundColor.setHex(m.hg);
 scene.fog.color.setHex(m.fog);scene.fog.near=m.fn;scene.fog.far=m.ff;PU.tint.value.setRGB(...m.tint);PU.EI.value=m.ink??.85;camera.far=Math.max(900,m.ff*2.2);camera.updateProjectionMatrix();
 const st=document.getElementById('stage');if(st)st.style.filter=m.css||'saturate(1.25) contrast(1.07) brightness(1.02)';
 const wm=document.getElementById('warm');if(wm)wm.style.background=m.warm||'rgba(255,160,70,.16)';const lk=document.getElementById('leak');if(lk)lk.style.opacity=m.leak??1;const ry=document.getElementById('rays');if(ry)ry.style.opacity=m.rays??1;}
// shadow box follows what the camera looks at (call every frame; big=true for high/wide shots)
function lightFollow(big){const d=new THREE.Vector3();camera.getWorldDirection(d);const f=cl(camera.position.y*.9,8,60);const tx=camera.position.x+d.x*f,tz=camera.position.z+d.z*f;const b=big?90:Math.max(24,Math.min(90,camera.position.y*1.6));const sc=sun.shadow.camera;
 if(sc.right!==b){sc.left=-b;sc.right=b;sc.top=b;sc.bottom=-b;sc.far=b*4+60;sc.updateProjectionMatrix();}const L=b*1.6+30;sun.position.set(tx+SUNDIR.x*L,Math.max(4,SUNDIR.y*L),tz+SUNDIR.z*L);sun.target.position.set(tx,0,tz);}
// ---------- SKY: gradient + sun/moon + stars + 2 moving cloud layers + far ranges in haze ----------
// o: {top,mid,hor, sun:dir[3], sunC, sunSize, glow, moon:dir|null, moonC, stars:0..1, cl:{c,shade,cover,cover2,speed,scale,soft}, ranges:[{c,h,r,rough,n,snow}], horizonFog}
function skyDome(o){o={top:0x2f7fe0,mid:0x8cc6f5,hor:0xe8f5fb,sun:[-.55,.55,.6],sunC:0xfff4d8,sunSize:1,glow:.6,moon:null,moonC:0xf4f0e0,stars:0,cl:{},ranges:[],...o};const c={c:0xffffff,shade:0xb8c4d8,cover:.45,cover2:.3,speed:1,scale:1,soft:.18,...o.cl};
 const g=new THREE.Group();g.visible=false;scene.add(g);
 const u={t:{value:0},top:{value:hx(o.top)},mid:{value:hx(o.mid)},hor:{value:hx(o.hor)},sd:{value:new THREE.Vector3(...o.sun).normalize()},sc:{value:hx(o.sunC)},ss:{value:o.sunSize},gl:{value:o.glow},
  md:{value:new THREE.Vector3(...(o.moon||[0,-1,0])).normalize()},mc:{value:hx(o.moonC)},mo:{value:o.moon?1:0},st:{value:o.stars},cc:{value:hx(c.c)},cs:{value:hx(c.shade)},cv:{value:c.cover},cv2:{value:c.cover2},csp:{value:c.speed},csc:{value:c.scale},cso:{value:c.soft}};
 const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.9999;}',fragmentShader:`
varying vec3 d;uniform float t,ss,gl,mo,st,cv,cv2,csp,csc,cso;uniform vec3 top,mid,hor,sd,sc,md,mc,cc,cs;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=v.y;
 vec3 c=y>0.?mix(mix(hor,mid,smoothstep(0.,.22,y)),top,smoothstep(.18,.85,y)):mix(hor,hor*.86,smoothstep(0.,-.2,y));
 float sdo=max(dot(v,sd),0.);c+=sc*(pow(sdo,8.)*.35+pow(sdo,60.)*.5)*gl;
 if(st>0.&&y>0.){vec3 q=v*360.;vec3 i=floor(q);float r=fract(sin(dot(i,vec3(12.9898,78.233,37.719)))*43758.5453);float tw=.6+.4*sin(t*3.+r*40.);float s=step(.9975-.0035*st,r)*pow(smoothstep(.3,0.,length(fract(q)-(fract(vec3(r*7.,r*13.,r*29.))*.4+.3))),2.)*(.6+r*2.)*tw;c+=vec3(s)*st*smoothstep(0.,.25,y);
  float mw=pow(max(0.,1.-abs(dot(v,normalize(vec3(.3,.5,-.8))))),18.)*st*.12;c+=vec3(.7,.75,1.)*mw*fbm(v.xz*9.);}
 float sun=smoothstep(.9992-.0012*ss,.9996-.0010*ss,dot(v,sd));c=mix(c,sc*1.6+.3,sun*step(0.,sd.y+.06));
 if(mo>.5){float md0=dot(v,md);float disc=smoothstep(.99935,.9996,md0);vec3 mv=normalize(cross(md,vec3(0,1,0)));float cr=fbm(vec2(dot(v,mv),v.y)*90.);c+=mc*pow(max(md0,0.),300.)*.4;c=mix(c,mc*(.85+.25*cr),disc);}
 if(y>.005){vec2 p=v.xz/(y+.08)*.9*csc;float tt=t*.012*csp;
  float a=fbm(p+vec2(tt,tt*.3));float b=fbm(p*1.9+vec2(-tt*1.6,tt*.6)+3.1);
  float k1=smoothstep(1.-cv,1.-cv+cso*2.,a)*smoothstep(0.,.12,y);float k2=smoothstep(1.-cv2,1.-cv2+cso*1.4,b)*smoothstep(.02,.2,y)*.85;
  float lit=clamp(.55+.6*dot(normalize(vec3(sd.x,.6,sd.z)),normalize(vec3(-(a-fbm(p+vec2(tt+.05,tt*.3))),.15,-(a-fbm(p+vec2(tt,tt*.3+.05)))))),0.,1.);
  vec3 cl1=mix(cs,cc,lit)+sc*pow(sdo,6.)*.45;vec3 cl2=mix(cs,cc,.75)+sc*pow(sdo,4.)*.3;
  float fadeH=smoothstep(.0,.35,y);c=mix(c,mix(hor,cl2,fadeH*.85+.15),k2);c=mix(c,mix(hor,cl1,fadeH*.85+.15),k1);}
 gl_FragColor=vec4(c,1.);}`});
 const dome=new THREE.Mesh(new THREE.SphereGeometry(800,48,32),m);dome.frustumCulled=false;dome.renderOrder=-10;g.add(dome);
 // far ranges: jagged rings coloured toward the horizon (aerial haze)
 (o.ranges||[]).forEach((rg,j)=>{rg={r:600-j*70,h:60,rough:1,n:240,c:0x7fa9c8,snow:0,base:-30,...rg};const pos=[],col=[],idx=[],p1=R(0,6),p2=R(0,6),p3=R(0,6),cA=hx(rg.c),cS=hx(rg.snowC||0xf4f8ff),cH=hx(o.hor);
  for(let i=0;i<=rg.n;i++){const a=i/rg.n*2*PI;let y=rg.h*(.5+.28*Math.sin(a*5+p1)+.16*Math.sin(a*13+p2)*rg.rough+.08*Math.sin(a*37+p3)*rg.rough+.05*Math.sin(a*83)*rg.rough);
   if(rg.mesa)y=rg.h*(Math.sin(a*6+p1)>.2?(.8+.05*Math.sin(a*60)):.25+.1*Math.sin(a*20));if(rg.city)y=rg.h*(.25+.75*fr(Math.sin(Math.floor(a*90)*12.9)*437.5))*(.4+.6*Math.abs(Math.sin(a*3+p1)));
   const x=Math.sin(a)*rg.r,z=Math.cos(a)*rg.r;pos.push(x,rg.base,z,x,y,z);const top=cA.clone();if(rg.snow&&y>rg.h*(1-rg.snow))top.lerp(cS,.85);const bot=cA.clone().lerp(cH,.55);col.push(bot.r,bot.g,bot.b,top.r,top.g,top.b);
   if(i<rg.n){const q=i*2;idx.push(q,q+2,q+1,q+1,q+2,q+3);}}
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gg.setIndex(idx);
  const mm=new THREE.Mesh(gg,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide,transparent:!!rg.op,opacity:rg.op||1}));mm.renderOrder=-9+j;mm.frustumCulled=false;g.add(mm);});
 g.u=u;g.onBeforeRender=()=>{};return g;}
function skyTick(t){if(!CURSET||!CURSET.sky)return;const g=CURSET.sky;g.position.set(camera.position.x,(CURSET.info.skyY||0)+camera.position.y*.0,camera.position.z);g.u.t.value=t;}
// ---------- WEATHER: GPU points around the camera ----------
const dotTx=ctex(64,64,(x)=>{const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);});
// kinds: snow, rain, dust(motes in light), leaves, fireflies, bubbles, embers, petals, sand(blowing)
function weather(kind,o={}){const K={snow:{n:2600,c:0xffffff,s:.09,fall:1.1,sway:.6,op:.95},rain:{n:3000,c:0xbfd0e0,s:.035,fall:14,sway:.05,op:.45,streak:1},dust:{n:900,c:0xfff0c8,s:.05,fall:-.04,sway:.25,op:.55},
  leaves:{n:500,c:0xe08a2a,s:.14,fall:.9,sway:1.2,op:1},fireflies:{n:420,c:0xfff27a,s:.09,fall:-.05,sway:.6,op:1,add:1,blink:1},bubbles:{n:900,c:0xd8f6ff,s:.08,fall:-.8,sway:.3,op:.7,ring:1},
  embers:{n:700,c:0xffa040,s:.06,fall:-.7,sway:.5,op:1,add:1,blink:1},petals:{n:700,c:0xffc0d8,s:.11,fall:.7,sway:1,op:1},sand:{n:2400,c:0xe8c890,s:.05,fall:.1,sway:3,op:.6,wind:8}}[kind];
 const p={...K,...o},N=p.n,pos=new Float32Array(N*3),rr=new Float32Array(N*4);for(let i=0;i<N;i++){rr.set([rnd(),rnd(),rnd(),rnd()],i*4);}
 const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(pos,3));gg.setAttribute('r',new THREE.BufferAttribute(rr,4));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:p.add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{t:{value:0},cp:{value:new THREE.Vector3()},c:{value:hx(p.c)},s:{value:p.s},fall:{value:p.fall},sway:{value:p.sway},op:{value:p.op},box:{value:p.box||22},wind:{value:p.wind||0},blink:{value:p.blink||0},ring:{value:p.ring||0},streak:{value:p.streak||0},map:{value:dotTx},yb:{value:p.yb??-1e4},yt:{value:p.yt??1e4}},
  vertexShader:`attribute vec4 r;uniform float t,s,fall,sway,box,wind,yb,yt;uniform vec3 cp;varying float a,vs;varying vec4 vr;
  void main(){vr=r;vec3 q=r.xyz*box-box*.5;q.y=r.y*box-box*.4;float yy=q.y-t*fall*(.7+.6*r.w);q.y=mod(yy+box*.4-cp.y+1000.*box,box)-box*.4;
   q.x+=sin(t*(.6+r.w)+r.z*30.)*sway+t*wind;q.z+=cos(t*(.5+r.x)+r.y*20.)*sway*.7;q.x=mod(q.x-cp.x+box*500.,box)-box*.5;q.z=mod(q.z-cp.z+box*500.,box)-box*.5;
   vec3 w=cp+q;a=step(yb,w.y)*step(w.y,yt);vec4 mv=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mv;vs=-mv.z;gl_PointSize=s*1400./max(-mv.z,.3)*(.6+.8*r.w);a*=smoothstep(.4,2.,-mv.z)*smoothstep(box*.55,box*.3,-mv.z);}`,
  fragmentShader:`uniform sampler2D map;uniform vec3 c;uniform float op,t,blink,ring,streak;varying float a,vs;varying vec4 vr;
  void main(){vec2 uv=gl_PointCoord;if(streak>0.){if(abs(uv.x-.5)>.07)discard;}float k=texture2D(map,uv).a;if(ring>0.){float d=length(uv-.5);k=smoothstep(.5,.42,d)*(.25+.75*smoothstep(.3,.45,d))+smoothstep(.2,.1,length(uv-vec2(.36,.34)))*.8;}
   float b=blink>0.?(.35+.65*pow(.5+.5*sin(t*(2.+vr.w*3.)+vr.x*50.),3.)):1.;gl_FragColor=vec4(c,k*op*a*b);if(gl_FragColor.a<.01)discard;}`});
 const pts=new THREE.Points(gg,m);pts.frustumCulled=false;pts.visible=false;scene.add(pts);pts.m=m;return pts;}
function wxTick(t){for(const s of SETL)if(s.wx)s.wx.visible=false;if(!CURSET||!CURSET.wx)return;const w=CURSET.wx;w.visible=true;w.m.uniforms.t.value=t;w.m.uniforms.cp.value.copy(camera.position);}
// ---------- GROUND ----------
const nz=(x,z,s=1)=>Math.sin(x*.013*s+1.3)*Math.sin(z*.011*s+.7)+.5*Math.sin(x*.031*s+z*.023*s+2)+.25*Math.sin(x*.071*s-z*.067*s);
// terrain: o={w,d,cx,cz,sx,sz,h(x,z),col(x,z,y,slope)->hex,tex,rep}  (vertex colours x texture; skirts down so no edges show)
function terra(P,o){const g=new THREE.PlaneGeometry(o.w,o.d,o.sx||200,o.sz||200);g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+(o.cx||0),z=p.getZ(i)+(o.cz||0);p.setXYZ(i,x,o.h(x,z),z);}
 g.computeVertexNormals();const n=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(o.col(p.getX(i),p.getZ(i),p.getY(i),1-n.getY(i)));const v=.92+.16*rnd();col.push(c.r*v,c.g*v,c.b*v);}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const m=add(P,g,o.mat||LM(0xffffff,{vertexColors:true,map:o.tex?rep(o.tex,o.rep||80,o.rep||80):null}));m.castShadow=false;return m;}
// instanced scatter: fn(i)->[x,y,z,scale,ry,colour,yScale,rx,rz] or null
function scat(P,geo,mat,n,fn,sh=1){const L=[];for(let i=0;i<n;i++){const r=fn(i);if(r)L.push(r);}if(!L.length)return null;const m=new THREE.InstancedMesh(geo,mat,L.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),c=new THREE.Color();
 L.forEach((r,i)=>{e.set(r[7]||0,r[4]||0,r[8]||0);q.setFromEuler(e);M.compose(new THREE.Vector3(r[0],r[1],r[2]),q,new THREE.Vector3(r[3],r[3]*(r[6]||1),r[3]));m.setMatrixAt(i,M);m.setColorAt(i,c.setHex(r[5]??0xffffff));});
 m.castShadow=!!sh;m.receiveShadow=true;P.add(m);return m;}
const scatInk=(P,geo,mat,n,fn,ink=INK1)=>{const L=[];for(let i=0;i<n;i++){const r=fn(i);if(r)L.push(r);}const a=scat(P,geo,mat,L.length,i=>L[i]);const b=scat(P,geo,ink,L.length,i=>L[i],0);return[a,b];};
// grass tufts (dark roots, light tips) like the railway world
const tuftG=(()=>{const pos=[],nor=[],col=[];for(let i=0;i<7;i++){const a=i*.9+R(0,.4),r=R(.02,.16),x=Math.cos(a)*r,z=Math.sin(a)*r,h=R(.22,.5),w=.03,lx=R(-.16,.16),lz=R(-.12,.12);pos.push(x-w*Math.sin(a),0,z+w*Math.cos(a),x+w*Math.sin(a),0,z-w*Math.cos(a),x+lx,h,z+lz);for(let q=0;q<3;q++)nor.push(0,1,0);col.push(.45,.5,.42,.45,.5,.42,1.15,1.15,.95);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g;})();
const tuftM=LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide});
function grass(P,n,area,hf,colf,o={}){return scat(P,tuftG,tuftM,n,i=>{const x=R(area[0],area[1]),z=R(area[2],area[3]);if(o.skip&&o.skip(x,z))return null;return[x,hf(x,z),z,R(.8,1.6)*(o.s||1),R(0,6.3),colf(x,z),R(.8,1.3)];},0);}
const flowerG=new THREE.IcosahedronGeometry(.06,0).translate(0,.28,0);const flowerM=LM(0xffffff);
// rocks: lumpy, flat shaded, stone texture
const rockG=[0,1,2].map(j=>{const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.82+.22*Math.sin(x*3.1+j)*Math.sin(y*4.3+j*2)*Math.sin(z*3.3+j)+.08*Math.sin(x*9+y*7);p.setXYZ(i,x*f*1.2,Math.max(-.35,y*f*.72),z*f);}g.computeVertexNormals();return g;});
const rockM=LM(0xffffff,{map:TX.stone,flatShading:true});
// conifer: stacked jagged cones with vertex shading; snow>0 = white tips
function pineGeo(snow,layers=5){const gs=[],c=new THREE.Color();for(let i=0;i<layers;i++){const r=1.55-i*(1.2/layers),h=1.6,g=new THREE.ConeGeometry(r,h,10,3);const p=g.attributes.position;for(let j=0;j<p.count;j++){const y=p.getY(j);if(y<-.7){const a=Math.atan2(p.getZ(j),p.getX(j)),f=1+.18*Math.sin(a*10+i);p.setX(j,p.getX(j)*f);p.setZ(j,p.getZ(j)*f);p.setY(j,y-.15*Math.abs(Math.sin(a*5+i)));}}
 g.translate(0,1.5+i*.8,0);const col=[];for(let j=0;j<p.count;j++){const y=p.getY(j),top=(y-(1.5+i*.8))/h+.5,v=.5+.55*top;if(snow&&top>.62-.2*snow)c.setRGB(1.3,1.32,1.4);else c.setRGB(v*.85,v,v*.8);col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gs.push(g.toNonIndexed());}
 const tr=new THREE.CylinderGeometry(.12,.22,1.8,7).translate(0,.9,0).toNonIndexed();const tc=[];for(let j=0;j<tr.attributes.position.count;j++)tc.push(.5,.36,.26);tr.setAttribute('color',new THREE.Float32BufferAttribute(tc,3));gs.push(tr);
 for(const g of gs)for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return mergeGeometries(gs);}
const pineM=LM(0xffffff,{vertexColors:true});
// palm: curved trunk + drooping fronds
function palmGeo(){const gs=[],c=new THREE.Color(),push=(g,f)=>{g=g.toNonIndexed();const col=[];const p=g.attributes.position;for(let j=0;j<p.count;j++){f(c,p.getX(j),p.getY(j),p.getZ(j));col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);gs.push(g);};
 const H=7;for(let i=0;i<14;i++){const y=i*H/14,bx=Math.pow(y/H,2)*1.6;const s=new THREE.CylinderGeometry(.2-i*.006,.24-i*.006,H/14+.02,9).translate(bx,y+H/28,0);push(s,(c,x,yy)=>c.setRGB(.62+.1*(fr(yy*3)>.5),.48,.33));}
 for(let k=0;k<9;k++){const a=k/9*2*PI,L=3.2;const sh=new THREE.PlaneGeometry(L,.9,8,1);const p=sh.attributes.position;for(let j=0;j<p.count;j++){const u=(p.getX(j)+L/2)/L,v=p.getY(j);p.setXYZ(j,u*L,-u*u*1.6+Math.abs(v)*.3*(1-u),v*(1-u*.7));}sh.rotateY(-a);sh.translate(1.6,H,0);push(sh,(c,x,y)=>c.setRGB(.3+.15*rnd(),.62,.25));}
 return mergeGeometries(gs);}
const palmM=LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide});
// leafy trees from the railway world (T1,T2,T3 + trunk): list of [x,y,z,s,ry,colour]
function trees(P,list){[T1,T2,T3].forEach((tg,q)=>{const L=list.filter((_,i)=>i%3===q);if(!L.length)return;scat(P,tg,leafM,L.length,i=>L[i]);scat(P,trunkG,trunkM,L.length,i=>[...L[i].slice(0,5),0xffffff]);});}
// ---------- WATER: depth gradient + fresnel sky + moving ripples + sun/moon glint + foam ----------
const WATERS=[];
function water(P,w,d,p,o={}){const m=new THREE.ShaderMaterial({fog:true,transparent:o.alpha!=null,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0},deep:{value:hx(o.deep??0x1f6f9a)},shal:{value:hx(o.shal??0x58b8d0)},sky:{value:hx(o.sky??0xcfe8f8)},sunD:{value:new THREE.Vector3(-.5,.5,.6).normalize()},sunC:{value:hx(0xfff2d0)},rs:{value:o.rs??1},amp:{value:o.amp??1},ice:{value:o.ice?1:0},al:{value:o.alpha??1},gl:{value:o.glint??1}}]),
 vertexShader:'#include <fog_pars_vertex>\nvarying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
 fragmentShader:`#include <fog_pars_fragment>
uniform float t,rs,ice,amp,al,gl;uniform vec3 deep,shal,sky,sunD,sunC;varying vec3 wp;
float hh(vec2 p){return sin(p.x*.9+t*1.3)*.5+sin(p.y*1.3-t*1.1)*.4+sin((p.x+p.y)*2.3+t*2.1)*.22+sin((p.x*3.1-p.y*2.7)-t*2.9)*.12+sin((p.x*6.3+p.y*5.1)+t*4.)*.05;}
void main(){vec2 q=wp.xz*rs;float e=.06,k=.07*amp*(1.-ice*.9);vec3 n=normalize(vec3(-(hh(q+vec2(e,0.))-hh(q))/e*k,1.,-(hh(q+vec2(0.,e))-hh(q))/e*k));
 vec3 v=normalize(cameraPosition-wp);float fr=pow(1.-max(dot(n,v),0.),4.);float dist=length(cameraPosition-wp);vec3 c=mix(shal,deep,clamp(dist/120.,0.,1.)*.55+.25);
 c=mix(c,sky,clamp(fr*.9+.04,0.,.7));vec3 h=normalize(sunD+v);float nh=max(dot(n,h),0.);c+=sunC*(pow(nh,400.)*2.2+pow(nh,60.)*.05)*gl;
 if(ice>.5){c=mix(c,vec3(.86,.93,1.),.35);float cr=smoothstep(.03,0.,abs(fract(dot(wp.xz,vec2(.31,.17))+.3*sin(wp.x*.2))-.5))*.15;c+=cr;}
 c+=smoothstep(.7,.98,hh(q*2.2+1.))*.035*(1.-ice);gl_FragColor=vec4(c,al);
#include <fog_fragment>
}`});const g=new THREE.PlaneGeometry(w,d);g.rotateX(-PI/2);const me=new THREE.Mesh(g,m);me.position.set(...p);P.add(me);WATERS.push(m);return me;}
function waterTick(t){for(const m of WATERS){m.uniforms.t.value=t;m.uniforms.sunD.value.copy(SUNDIR);m.uniforms.sunC.value.copy(sun.color);}}
// ---------- BUILDINGS ----------
// window texture variants (lit=1 glows at night)
const winTex=(lit,frame='#f6efe2',glass='#3e5878',sky='#8fb4d4')=>ctex(128,128,(x,w,h)=>{x.fillStyle=frame;x.fillRect(0,0,w,h);x.fillStyle=lit?'#ffcf6a':glass;x.fillRect(12,12,104,104);x.fillStyle=lit?'#ffe9a8':sky;x.fillRect(16,16,96,lit?96:40);if(lit){x.fillStyle='rgba(180,110,40,.35)';x.fillRect(16,70,96,42);}x.fillStyle=frame;x.fillRect(60,8,8,112);x.fillRect(8,60,112,8);});
const WIN={day:LM(0xffffff,{map:winTex(0)}),lit:new THREE.MeshBasicMaterial({map:winTex(1),fog:true})};
// gable house on a builder b: (x,y,z) centre of floor, w wide, d deep, h wall height; wall/roof materials; ry turn; o:{rh,win,door,chim,floors,winM}
function gable(b,x,y,z,w,d,h,wall,roof,ry=0,o={}){const c=Math.cos(ry),s=Math.sin(ry),P=(a,hh,dd)=>[x+a*c+dd*s,y+hh,z-a*s+dd*c];b.box(w,h,d,wall,P(0,h/2,0),[0,ry,0]);const rh=o.rh??w*.42;
 const sh=new THREE.Shape([new THREE.Vector2(-w/2-.3,-.05),new THREE.Vector2(0,rh),new THREE.Vector2(w/2+.3,-.05)]);b.a(new THREE.ExtrudeGeometry(sh,{depth:d+.6,bevelEnabled:false}).translate(0,0,-(d+.6)/2),roof,P(0,h,0),[0,ry,0]);
 const wm=o.winM||MAT.win;if(o.win!==0){const fl=o.floors||Math.max(1,Math.round(h/2.8)),n=Math.max(1,Math.floor(w/1.9));for(let f=0;f<fl;f++)for(let i=0;i<n;i++){const a=-w/2+(i+.5)*w/n,yy=(f+.55)*h/fl;if(o.door!=null&&f===0&&Math.abs(a-o.door)<.9)continue;for(const sd of[1,-1])b.box(.75,1,.07,wm,P(a,yy,sd*(d/2+.02)),[0,ry,0]);}
  const m2=Math.max(1,Math.floor(d/2.2));for(let f=0;f<fl;f++)for(let i=0;i<m2;i++){const dd=-d/2+(i+.5)*d/m2,yy=(f+.55)*h/fl;for(const sd of[1,-1])b.box(.07,1,.75,wm,P(sd*(w/2+.02),yy,dd),[0,ry,0]);}}
 if(o.door!=null){b.box(1,1.9,.1,o.doorM||MAT.door,P(o.door,.95,d/2+.04),[0,ry,0]);b.box(1.3,.12,.5,MAT.stone,P(o.door,.06,d/2+.25),[0,ry,0]);}
 if(o.chim)b.box(.6,rh+.8,.6,MAT.brick,P(w*.25,h+rh*.5+.3,d*.2),[0,ry,0]);}
// flat-roof block (city / modern): windows on all four faces, parapet
function block(b,x,y,z,w,d,h,wall,ry=0,o={}){const c=Math.cos(ry),s=Math.sin(ry),P=(a,hh,dd)=>[x+a*c+dd*s,y+hh,z-a*s+dd*c];b.box(w,h,d,wall,P(0,h/2,0),[0,ry,0]);b.box(w+.3,.4,d+.3,o.trim||MAT.stone,P(0,h+.2,0),[0,ry,0]);
 const wm=o.winM||MAT.win,fh=o.fh||3,fl=Math.floor((h-.6)/fh);for(let f=o.shop?1:0;f<fl;f++){const yy=f*fh+fh*.6;const n=Math.max(1,Math.floor(w/(o.ws||2.2)));for(let i=0;i<n;i++){const a=-w/2+(i+.5)*w/n;for(const sd of[1,-1])b.box(o.ww||1,o.wh||1.5,.08,wm,P(a,yy,sd*(d/2+.02)),[0,ry,0]);}
  const m2=Math.max(1,Math.floor(d/(o.ws||2.2)));for(let i=0;i<m2;i++){const dd=-d/2+(i+.5)*d/m2;for(const sd of[1,-1])b.box(.08,o.wh||1.5,o.ww||1,wm,P(sd*(w/2+.02),yy,dd),[0,ry,0]);}}}
// ---------- LIFE ----------
const birdG=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,.12,0,-.05,0,0,0,-.04,0,0,-.04,0,.05,0,0,.5,.12,0],3));g.computeVertexNormals();return g;})();
function birds(P,n,c,r,y,col=0x2a2a2a,sz=1.3){const L=[];for(let i=0;i<n;i++){const m=new THREE.Mesh(birdG,new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide,fog:true}));m.u=[R(0,6.3),R(.6,1.2),R(.7,1.3),R(-3,3)];P.add(m);L.push(m);}
 return t=>L.forEach(m=>{const a=m.u[0]+t*.12*m.u[2];m.position.set(c[0]+Math.cos(a)*r*m.u[1],y+m.u[3]+Math.sin(t*1.3+m.u[0])*.6,c[2]+Math.sin(a)*r*m.u[1]);m.rotation.set(0,-a,0);const f=Math.sin(t*9*m.u[2]+m.u[0]);m.scale.set(sz,sz*(.3+.9*Math.abs(f)),sz);});}
// smoke column (chimneys, campfire, volcano): sprites rising from a world point
const puffTx=ctex(128,128,(x)=>{const g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.55,'rgba(240,240,245,.55)');g.addColorStop(1,'rgba(235,235,240,0)');x.fillStyle=g;x.fillRect(0,0,128,128);});
function smoke(P,p,o={}){o={n:14,c:0xdfe2ea,rise:2.2,spread:.6,size:1.2,drift:[.6,0],op:.7,...o};const L=[];for(let i=0;i<o.n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTx,color:o.c,transparent:true,depthWrite:false,opacity:o.op}));s.u=rnd();P.add(s);L.push(s);}
 return t=>L.forEach((s,i)=>{const a=fr(t*.12*(o.speed||1)+i/o.n+s.u*.05);s.position.set(p[0]+a*o.drift[0]*6+Math.sin(i*3+t*.5)*o.spread*a,p[1]+a*o.rise*6,p[2]+a*o.drift[1]*6+Math.cos(i*2)*o.spread*a);const q=o.size*(.5+a*2.4);s.scale.set(q,q,1);s.material.opacity=o.op*Math.sin(a*PI)*(1-a*.4);});}
// glow sprite (lamps, windows at night, sun flare on props)
function glow(P,p,c=0xffc870,s=1.5,op=.8){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTx,color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:op}));m.position.set(...p);m.scale.set(s,s,1);P.add(m);return m;}
// ---------- INTERIOR ROOM (walls with real window holes that show the sky) ----------
// room(P,{w,d,h,x,z,floor,wall,ceil,win:[[side,'x along wall',y,w,h],...],door:[side,a,w,h]}) sides: 'n','s','e','w'
function room(P,o){o={w:10,d:8,h:3.2,x:0,z:0,t:.25,...o};const b=new Bld(),fl=o.floor,wl=o.wall,ce=o.ceil||wl;
 b.box(o.w,.2,o.d,fl,[o.x,-.1,o.z]);b.box(o.w+o.t*2,.2,o.d+o.t*2,ce,[o.x,o.h+.1,o.z]);
 const holes=s=>[...(o.win||[]).filter(q=>q[0]===s).map(q=>({a:q[1],y:q[2],w:q[3],h:q[4]})),...(o.door&&o.door[0]===s?[{a:o.door[1],y:o.door[3]/2,w:o.door[2],h:o.door[3]}]:[])];
 const wall=(s,L,mk)=>{const H=holes(s).sort((p,q)=>p.a-q.a);let x0=-L/2;for(const q of H){const a0=q.a-q.w/2,a1=q.a+q.w/2;if(a0>x0)mk((x0+a0)/2,a0-x0,o.h/2,o.h);const y0=q.y-q.h/2,y1=q.y+q.h/2;if(y0>0)mk(q.a,q.w,y0/2,y0);if(y1<o.h)mk(q.a,q.w,(y1+o.h)/2,o.h-y1);x0=a1;}if(x0<L/2)mk((x0+L/2)/2,L/2-x0,o.h/2,o.h);};
 wall('n',o.w,(a,w,y,h)=>b.box(w,h,o.t,wl,[o.x+a,y,o.z-o.d/2-o.t/2]));wall('s',o.w,(a,w,y,h)=>b.box(w,h,o.t,wl,[o.x+a,y,o.z+o.d/2+o.t/2]));
 wall('w',o.d,(a,w,y,h)=>b.box(o.t,h,w,wl,[o.x-o.w/2-o.t/2,y,o.z+a]));wall('e',o.d,(a,w,y,h)=>b.box(o.t,h,w,wl,[o.x+o.w/2+o.t/2,y,o.z+a]));
 for(const q of(o.win||[])){const fm=o.frame||MAT.cream;const s=q[0],ax=s==='n'||s==='s';const z0=s==='n'?o.z-o.d/2-o.t/2:s==='s'?o.z+o.d/2+o.t/2:0,x0=s==='w'?o.x-o.w/2-o.t/2:s==='e'?o.x+o.w/2+o.t/2:0;
  const at=(a,y)=>ax?[o.x+a,y,z0]:[x0,y,o.z+a];const sz=(w,h)=>ax?[w,h,o.t+.08]:[o.t+.08,h,w];
  b.box(...sz(q[3]+.16,.12),fm,at(q[1],q[2]-q[4]/2));b.box(...sz(q[3]+.16,.12),fm,at(q[1],q[2]+q[4]/2));b.box(...sz(.1,q[4]),fm,at(q[1]-q[3]/2,q[2]));b.box(...sz(.1,q[4]),fm,at(q[1]+q[3]/2,q[2]));b.box(...sz(.06,q[4]),fm,at(q[1],q[2]));b.box(...sz(q[3],.06),fm,at(q[1],q[2]));}
 return b;}
// ---------- per-frame for the active set ----------
function setTick(t,big){skyTick(t);wxTick(t);waterTick(t);lightFollow(big);if(CURSET&&CURSET.tick)CURSET.tick(t);}
function setCam(s,c,u){const a=ez(cl(u)),p=c[0].map((v,i)=>lerp(v,c[1][i],a)),l=c[2].map((v,i)=>lerp(v,(c[3]||c[2])[i],a));camera.fov=c[4]||46;camera.up.set(0,1,0);camera.position.set(...W_(s,p));camera.lookAt(...W_(s,l));PU.F.value=Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=c[5]??15;PU.whip.value.set(0,0);PU.zoom.value=0;camera.updateProjectionMatrix();camera.updateMatrixWorld();}
// ---------- shared props ----------
// boat hull: pointed bow at +z, rounded stern; L long, B beam, D draft. Returns [hullGeo, deckGeo] (deck at y=0)
function hullGeo(L=6,B=2.4,D=1.1){const g=new THREE.SphereGeometry(1,28,10,0,2*PI,PI/2,PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const f=z>0?Math.pow(1-z,.75)*.98+.02:1-.25*Math.pow(-z,3);p.setXYZ(i,x*B/2*f,y*D+(z>0?z*z*.35*D:0),z*L/2);}
 g.computeVertexNormals();const sh=new THREE.Shape();const n=24;for(let i=0;i<=n;i++){const a=i/n*2*PI,x=Math.cos(a),z=Math.sin(a);const f=z>0?Math.pow(1-z,.75)*.98+.02:1-.25*Math.pow(-z,3);const X=x*B/2*f*.96,Z=z*L/2*.98;i?sh.lineTo(X,Z):sh.moveTo(X,Z);}
 const dk=new THREE.ShapeGeometry(sh);dk.rotateX(PI/2);dk.scale(1,1,-1);return[g,dk];}
// cobblestone / paving / planks textures
const TXS={cobble:ctex(256,256,(x,w,h)=>{x.fillStyle='#8f8676';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const cx=i*32+(j%2)*16+R(-3,3),cy=j*32+R(-3,3),r=R(11,14);const v=R(150,205)|0;x.fillStyle=`rgb(${v},${v-8|0},${v-20|0})`;x.beginPath();x.ellipse(cx,cy,r,r*.85,R(0,3),0,7);x.fill();x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.ellipse(cx-3,cy-4,r*.5,r*.35,0,0,7);x.fill();}},[1,1]),
 pave:ctex(256,256,(x,w,h)=>{x.fillStyle='#b8b2a6';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=R(190,225)|0;x.fillStyle=`rgb(${v},${v-4|0},${v-10|0})`;x.fillRect(i*64+2,j*64+2,60,60);}}),
 plank:ctex(256,256,(x,w,h)=>{for(let j=0;j<8;j++){const v=R(150,190)|0;x.fillStyle=`rgb(${v},${v*.72|0},${v*.48|0})`;x.fillRect(0,j*32,w,31);x.strokeStyle='rgba(60,35,20,.25)';for(let k=0;k<5;k++){x.beginPath();x.moveTo(0,j*32+R(4,28));x.bezierCurveTo(80,j*32+R(4,28),170,j*32+R(4,28),256,j*32+R(4,28));x.stroke();}x.fillStyle='#4a3020';x.fillRect(0,j*32+31,w,1);}}),
 roofT:ctex(256,256,(x,w,h)=>{for(let j=0;j<10;j++)for(let i=0;i<9;i++){const v=R(.85,1.08);x.fillStyle=`rgb(${210*v|0},${110*v|0},${72*v|0})`;x.beginPath();x.arc(i*30+(j%2)*15,j*26+20,15,PI,0);x.lineTo(i*30+(j%2)*15+15,j*26+26);x.lineTo(i*30+(j%2)*15-15,j*26+26);x.fill();x.strokeStyle='rgba(80,30,10,.35)';x.stroke();}}),
 shingle:ctex(256,256,(x,w,h)=>{for(let j=0;j<12;j++)for(let i=0;i<8;i++){const v=R(.8,1.1)*170|0;x.fillStyle=`rgb(${v},${v|0},${v|0})`;x.fillRect(i*32+(j%2)*16,j*22,31,21);}})};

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

// ===== SHOT RECIPES (work/sets/shots.js, Dec 17): ready camera moves that work on ANY set, any spot, no hand-written numbers.
// SHOT.<recipe>(S,target,o) -> cam [p0,p1,look0,look1,fov,blur] for setCam(S,cam,u).  S = SETS.name, built first (useSet).
// target: a spot name ('quay'), a set-local [x,y,z], or a prop Group placed in the set.  o.a = side in degrees (0 = camera on +z side of it),
// o.d distance (m), o.h height to look at (default 1.3), o.fov, o.blur.  Recipes: low, push, pull, glide, crane, arc, high, reveal, track(S,from,to).
// Each recipe tries the side you asked for first, then turns round the subject until the camera has a clear view: not inside or against a
// building, rock or tree, not under the ground, and nothing solid between it and the subject; grass and flowers right on the
// camera's path are thinned out so no giant blade covers the lens.
// SHOT.all(S,spot) -> {low,push,pull,glide,crane,arc,high,reveal}.  Use: const C=SHOT.all(SETS.railyard,'turntable'); setCam(S,C.push,u)
const SHOT=(()=>{const rc=new THREE.Raycaster(),V=new THREE.Vector3(),D=new THREE.Vector3(),cache=new Map();
 const solid=S=>{if(!cache.has(S)){const L=[];S.g.updateMatrixWorld(true);S.g.traverse(o=>{if(!o.isMesh||!o.visible||(o.material&&o.material.transparent))return;
   const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(o.isInstancedMesh&&g.boundingSphere.radius<.7)return;L.push(o);});cache.set(S,L);}return cache.get(S);};
 const W=(S,p)=>[p[0]+S.o[0],p[1]+S.o[1],p[2]+S.o[2]];
 const hits=(S,a,dir,far)=>{rc.camera=camera;rc.set(V.set(...W(S,a)),D.set(...dir).normalize());rc.far=far;return rc.intersectObjects(solid(S),false);};
 // ground under x,z: the highest surface no more than 4 m above y (so roofs and tree tops overhead don't count)
 const ground=(S,x,z,y=0)=>{const H=hits(S,[x,y+300,z],[0,-1,0],900).map(h=>h.point.y-S.o[1]);if(!H.length)return 0;return H.find(v=>v<=y+4)??H[H.length-1];};
 const tgt=(S,t)=>{let c=typeof t==='string'?(S.spots[t]||Object.values(S.spots)[0]||[0,0,0]):t.isObject3D?(()=>{const p=new THREE.Vector3();t.getWorldPosition(p);return[p.x-S.o[0],p.y-S.o[1],p.z-S.o[2]];})():t;
  c=[...c];const g=ground(S,c[0],c[2],c[1]);if(g>c[1]&&g-c[1]<1.5)c[1]=g;return c;};
 // lift a camera point so it sits h metres over the local ground (never below its asked height above the subject)
 const lift=(S,p,base,cl)=>{const rel=p[1]-base,g=ground(S,p[0],p[2],p[1]);return[p[0],Math.max(p[1],g+Math.max(cl,Math.min(rel,40))),p[2]];};
 // a camera point is clear when nothing solid sits between it and the look point (last 15% excepted: the subject itself)
 // and nothing solid is within 1.6 m in front of the lens (centre and the four frame edges)
 const clear=(S,p,l)=>{const d=[l[0]-p[0],l[1]-p[1],l[2]-p[2]],L=Math.hypot(...d);const h=hits(S,p,d,L)[0];if(h&&h.distance<L*.85-.5)return false;
  const f=new THREE.Vector3(...d).normalize(),r=new THREE.Vector3().crossVectors(f,new THREE.Vector3(0,1,0)).normalize(),u=new THREE.Vector3().crossVectors(r,f);
  for(const[a,b]of[[0,0],[.35,0],[-.35,0],[0,.55],[0,-.45]]){const v=f.clone().addScaledVector(r,a).addScaledVector(u,b);const k=hits(S,p,[v.x,v.y,v.z],1.6)[0];if(k)return false;}return true;};
 const at=(c,a,d,y)=>[c[0]+Math.sin(a)*d,y,c[2]+Math.cos(a)*d];
 const TRY=[0,30,-30,60,-60,95,-95,135,-135,180];
 // build(a,ds): recipe body for side angle a (radians) and distance scale ds -> [p0,p1,l0,l1]
 const solve=(S,t,o,body,fov,blur,cl=.6)=>{const c=tgt(S,t),a0=(o.a??30)*PI/180;let best=null;
  for(const ds of[1,.75,1.35])for(const da of TRY){const r=body(c,a0+da*PI/180,ds);const p0=lift(S,r[0],c[1],cl),p1=lift(S,r[1],c[1],cl);
   const cam=[p0,p1,r[2],r[3],o.fov??fov,o.blur??blur];if(!best)best=cam;if(clear(S,p0,r[2])&&clear(S,p1,r[3]))return thin(S,cam);}
  return thin(S,best);};
 // thin out grass and flowers within 1.1 m of the camera's path, so no giant blade sits on the lens (set-level, like the sets' own cams do)
 const M=new THREE.Matrix4(),P=new THREE.Vector3();
 const thin=(S,cam)=>{const a=W(S,cam[0]),b=W(S,cam[1]),dx=b[0]-a[0],dz=b[2]-a[2],L2=dx*dx+dz*dz||1e-6;
  S.g.traverse(o=>{if(!o.isInstancedMesh)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere.radius>=1.5)return;let ch=0;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);P.setFromMatrixPosition(M).applyMatrix4(o.matrixWorld);const t=Math.max(0,Math.min(1,((P.x-a[0])*dx+(P.z-a[2])*dz)/L2));
    const qx=a[0]+dx*t-P.x,qz=a[2]+dz*t-P.z,qy=a[1]+(b[1]-a[1])*t-P.y;if(qx*qx+qz*qz<1.2&&qy<3){M.makeScale(0,0,0);o.setMatrixAt(i,M);ch=1;}}
   if(ch)o.instanceMatrix.needsUpdate=true;});return cam;};
 const LK=(c,o,dy=0)=>[c[0],c[1]+(o.h??1.3)+dy,c[2]];
 const R={
  low:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??6)*k,y=c[1]+.85;return[at(c,a-.12,d,y),at(c,a+.12,d*.9,y),LK(c,o),LK(c,o)];},36,17,.8),            // low and close, slight slide
  push:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??7)*k;return[at(c,a,d*1.7,c[1]+1.7),at(c,a,d*.8,c[1]+1.4),LK(c,o),LK(c,o)];},44,14),               // push in
  pull:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??7)*k;return[at(c,a,d*.8,c[1]+1.4),at(c,a,d*2.4,c[1]+4.5),LK(c,o),LK(c,o,.5)];},44,12),             // pull back to show the place
  glide:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??7)*k,s=o.len??d*.8,tx=Math.cos(a),tz=-Math.sin(a),p=at(c,a,d,c[1]+1.5),l=LK(c,o);
   return[[p[0]-tx*s,p[1],p[2]-tz*s],[p[0]+tx*s,p[1],p[2]+tz*s],[l[0]-tx*s*.3,l[1],l[2]-tz*s*.3],[l[0]+tx*s*.3,l[1],l[2]+tz*s*.3]];},42,14),             // tracking past it
  crane:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??7)*k;return[at(c,a,d,c[1]+1.1),at(c,a,d*1.5,c[1]+(o.up??11)),LK(c,o),LK(c,o,-.4)];},46,12),        // crane up over it
  arc:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??8)*k,s=(o.deg??50)*PI/180;return[at(c,a-s/2,d,c[1]+2.3),at(c,a+s/2,d,c[1]+2.8),LK(c,o),LK(c,o)];},42,13), // part orbit
  high:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??7)*k;return[at(c,a,d*3,c[1]+d*2.6),at(c,a+.25,d*2.6,c[1]+d*2.3),[c[0],c[1]+.5,c[2]],[c[0],c[1]+.5,c[2]]];},48,8,2), // high wide
  reveal:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??7)*k;return[at(c,a,d*.7,c[1]+.9),at(c,a,d*1.9,c[1]+2.6),[c[0]+Math.sin(a)*d*.25,c[1]+.2,c[2]+Math.cos(a)*d*.25],LK(c,o)];},40,15,.8), // tilt up from the ground
  track:(S,f,t,o={})=>{const A=tgt(S,f),B=tgt(S,t),dx=B[0]-A[0],dz=B[2]-A[2],L=Math.hypot(dx,dz)||1,h=o.h??1.3,y=o.y??1.4;let best=null;
   for(const side of[o.side??5,-(o.side??5),(o.side??5)*1.8,-(o.side??5)*1.8]){const nx=-dz/L*side,nz=dx/L*side;
    const p0=lift(S,[A[0]+nx,A[1]+y,A[2]+nz],A[1],.8),p1=lift(S,[B[0]+nx,B[1]+y,B[2]+nz],B[1],.8),l0=[A[0]+dx*.15,A[1]+h,A[2]+dz*.15],l1=[B[0]+dx*.15,B[1]+h,B[2]+dz*.15];
    const cam=[p0,p1,l0,l1,o.fov??44,o.blur??15];if(!best)best=cam;if(clear(S,p0,l0)&&clear(S,p1,l1))return thin(S,cam);}return thin(S,best);}, // run beside a route
 };
 R.all=(S,t,o={})=>{const r={};for(const k of['low','push','pull','glide','crane','arc','high','reveal'])r[k]=R[k](S,t,o);return r;};
 R.ground=ground;R.spot=tgt;R.clear=clear;
 return R;})();

// ===== POLAR: polar night on the sea ice. Green-violet aurora curtains, stars, a low moon; a wooden expedition ship frozen into pack ice with glowing portholes,
// pressure ridges, tall icebergs with blue-glowing cracks, a camp tent glowing orange, sled and husky team, crates, pennants, penguins by a frozen lead, drifting snow.
defSet('polar',{title:'Polar Night',desc:'Polar night on the sea ice: rippling green-violet aurora and a low moon over a wooden expedition ship frozen into the pack, glowing portholes and lanterns, pressure ridges, tall icebergs with blue-lit cracks, a warm orange camp tent, sled and husky team, crates and pennants, penguins by a frozen lead, drifting snow.',
 pal:['#0b1d44 polar navy','#5cf2a8 aurora green','#a46bff aurora violet','#e6f2ff moonlit ice','#ff9a3c lamp orange'],
 mood:{sun:0xc8d4ff,si:1.6,sd:[.84,.4,-.48],h:1.3,hc:0x9cc6ea,hg:0x55649e,fog:0x1d4270,fn:70,ff:560,tint:[.97,1.02,1.06],ink:.85,css:'saturate(1.15) contrast(1.1) brightness(1.08)',warm:'rgba(90,255,190,.05)',leak:0,rays:0},
 sky:{top:0x020720,mid:0x0b2152,hor:0x23527c,sun:[0,-.7,.3],sunC:0x000000,glow:0,moon:[.837,.259,-.483],moonC:0xd8cfb8,stars:1,
  cl:{cover:.14,cover2:.2,speed:.6,scale:.9,c:0x3f5f92,shade:0x0a1534,soft:.26},
  ranges:[{c:0x2c4c80,h:48,r:665,rough:1.3,snow:.75,snowC:0x9ec4ea},{c:0x1e3a6a,h:20,r:595,rough:.6,snow:.95,snowC:0x86aed8}]},
 weather:'snow',wx:{n:2000,s:.065,fall:.5,sway:.9,wind:1.2,op:.85}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const V3=THREE.Vector3,UP=new V3(0,1,0);
 // ---------- layout ----------
 const SHY=2.5,SHL=34,SHB=8.6;                    // ship deck height above the ice, length (along x), beam
 const TENT=[-8,17],TENT2=[-13.5,20.5],SLED=[3.2,17];
 const leadZ=x=>-31+7*Math.sin(x*.021+.5)+3*Math.sin(x*.063),leadD=(x,z)=>Math.abs(z-leadZ(x));
 const hullF=zn=>zn>0?Math.pow(1-Math.min(zn,1),.75)*.98+.02:1-.25*Math.pow(Math.min(-zn,1),3);
 const hullHW=x=>SHB/2*hullF(x/(SHL/2));          // half-beam at world x
 const shipE=(x,z)=>Math.hypot(x/(SHL/2+.6),z/(SHB/2+.4));
 const POLY=[72,-74];
 const hgt=(x,z)=>{const r=Math.hypot(x,z);let y=.18+.16*nz(x*2.2,z*2.2,2)+.07*Math.sin(x*1.3+z*.4)*Math.sin(z*1.1-x*.3)+ss(60,300,r)*1.4*nz(x*.5,z*.5,1);
  const e=shipE(x,z);y+=.75*Math.exp(-Math.pow((e-1.05)*3.2,2));if(e<1)y=Math.max(y,.6);
  y=lerp(y,-.6,ss(6.2,4.4,leadD(x,z)));y=lerp(y,-.6,ss(26,20,Math.hypot(x-POLY[0],(z-POLY[1])*1.3)));return y;};
 // ---------- cameras first (props keep clear) ----------
 const gy=(x,z)=>Math.max(hgt(x,z),0);
 const cams={
  iceLow:[[22,gy(22,9)+.55,9],[19,gy(19,8.2)+.6,8.2],[6,6,0],[2,8,-2],46,16],
  dogGlide:[[17,gy(17,20.8)+.9,20.8],[8.5,gy(8.5,20.8)+.9,20.8],[14,.7,17],[6,.8,17],42,16],
  tentPush:[[1,gy(1,29)+1.3,29],[-3,gy(-3,25)+1.25,25],[-8,1.6,16.5],[-8.4,1.6,16.8],44,14],
  mastCrane:[[11,gy(11,13)+1.5,13],[9,21,14],[0,6,0],[-2,24,-14],46,10],
  bergGlide:[[20,gy(20,-11)+1.9,-11],[27,gy(27,-14)+2.1,-14],[150,16,-110],[150,20,-110],44,12],
  highWide:[[-70,38,62],[-50,44,48],[0,2,0],[4,2,-4],46,8],
  campWalk:[[-23,gy(-23,27)+1.65,27],[-18,gy(-18,21)+1.7,21],[-4,2.5,4],[-1,3.6,1],44,13],
  deckView:[[-8,SHY+2.6,-.6],[-8,SHY+2.7,-2.7],[-12,3,-60],[-16,7,-70],46,12]};
 const KEEP=[];for(const[nm,c]of Object.entries(cams))if(c[0][1]<10&&nm!=='deckView')for(let u=0;u<=1.001;u+=.25){const p=[lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)],l=[lerp(c[2][0],c[3][0],u),lerp(c[2][2],c[3][2],u)],dx=l[0]-p[0],dz=l[1]-p[1],L=Math.hypot(dx,dz)||1,m=Math.min(L,70);KEEP.push([p[0],p[1],p[0]+dx/L*m,p[1]+dz/L*m]);}
 const clearC=(x,z,r=3)=>KEEP.every(([a,b,c,d])=>{const dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,u=cl(((x-a)*dx+(z-b)*dz)/L);return Math.hypot(x-a-dx*u,z-b-dz*u)>r;});
 const inCamp=(x,z)=>Math.hypot(x-TENT[0],z-TENT[1])<4||Math.hypot(x-TENT2[0],z-TENT2[1])<3.2||(x>.5&&x<17&&z>14.8&&z<19.4)||(x>-5&&x<-1&&z>3.5&&z<11)||(x>-12&&x<-1&&z>9&&z<15&&Math.abs((z-9)-(x+1)*-.6)<1.4);
 const keepOut=(x,z)=>shipE(x,z)<1.12||inCamp(x,z);
 // ---------- textures ----------
 const snowTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#f2f7ff';x.fillRect(0,0,w,h);for(let i=0;i<1800;i++){x.fillStyle=`rgba(${R(150,200)|0},${R(175,215)|0},${R(215,245)|0},${R(.05,.18)})`;x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(2,9),R(1,3),.5,0,7);x.fill();}
  for(let i=0;i<500;i++){x.fillStyle=`rgba(255,255,255,${R(.4,.9)})`;x.fillRect(rnd()*w,rnd()*h,1.5,1.5);}},[1,1]);
 const canvasTx=ctex(128,128,(x,w,h)=>{x.fillStyle='#e8a050';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle='rgba(120,50,10,.25)';x.fillRect(0,i*16+14,w,2);}for(let i=0;i<300;i++){x.fillStyle=`rgba(255,230,170,${R(.05,.2)})`;x.fillRect(rnd()*w,rnd()*h,R(1,4),1);}},[1,1]);
 const crackTx=ctex(512,512,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.lineCap='round';for(let i=0;i<34;i++){let a=rnd()*w,b=rnd()*h*.3+h*.1;const pts=[[a,b]];const n=6+R(0,8)|0;for(let k=0;k<n;k++){a+=R(-16,16);b+=R(12,40);pts.push([a,b]);}
   for(const[lw,col]of[[9,'rgba(40,140,255,.25)'],[4,'rgba(90,200,255,.6)'],[1.6,'rgba(220,250,255,1)']]){x.strokeStyle=col;x.lineWidth=lw*(.6+rnd()*.6);x.beginPath();pts.forEach(([p,q],k)=>k?x.lineTo(p,q):x.moveTo(p,q));x.stroke();}}},[3,2]);
 // ---------- ground: dense near, sparse far (to the horizon) ----------
 const gcol=(x,z,y,s)=>{if(y<-.2)return 0x3a6a9a;const ld=Math.min(leadD(x,z),Math.hypot(x-POLY[0],(z-POLY[1])*1.3)-14);if(ld<6.8)return nz(x*6,z*6,3)>0?0xbfe0f8:0xa8d2f2;
  const m=nz(x*1.7,z*1.7,2),m2=nz(x*6,z*6+20,3);const r=Math.hypot(x,z);if(r>220)return m>0?0xd8e8fa:0xc6dcf4;return m>.45?(m2>0?0xf6faff:0xeaf3ff):m>-.4?(m2>.3?0xdce9fb:0xe6f0fd):0xd0e2f8;};
 {const n=360,A=560,k3=7,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k3*u*u*u)/(1+k3);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i)),z=f(p.getZ(i));p.setXYZ(i,x,hgt(x,z),z);uv.setXY(i,x/5,z/5);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(gcol(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.95+.1*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=snowTx.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;}
 // black new ice in the leads: mirror-smooth, reflects the aurora green
 water(P,1400,1400,[0,-.05,0],{deep:0x081634,shal:0x10285a,sky:0x2a9a90,rs:.35,amp:.12,glint:1.3});
 // pancake ice and floes drifting in the leads
 {const L=[];for(let i=0;i<3200;i++){let x,z;if(i<2600){x=R(-220,220);z=leadZ(x)+R(-4.6,4.6);}else{const a=R(0,2*PI),r=Math.sqrt(rnd())*20;x=POLY[0]+Math.cos(a)*r;z=POLY[1]+Math.sin(a)*r/1.3;}if(hgt(x,z)>-.25)continue;const big=rnd()<.12;L.push([x,-.02,z,big?R(1.4,3):R(.25,1.1),R(0,6),[0xe8f4ff,0xcfe6fa,0xb8daf6,0xf4f9ff][Math.floor(R(0,4))],big?1.6:1]);}
  scatInk(P,new THREE.CylinderGeometry(1,1,.09,9),LM(0xffffff,{map:snowTx}),L.length,i=>L[i]);}
 // ---------- AURORA: additive curtains with moving rays and folds ----------
 const auroraU=[];
 const curtain=(a0,a1,r,y0,H,ph,c1,c2,I)=>{const N=180,M=5,pos=[],uvs=[],idx=[];for(let i=0;i<=N;i++){const u=i/N,a=a0+(a1-a0)*u,rr=r+Math.sin(u*9+ph)*26+Math.sin(u*23+ph*2)*8;for(let j=0;j<=M;j++){const v=j/M;pos.push(Math.sin(a)*rr,y0+v*H+Math.sin(u*5+ph)*16+Math.sin(u*14-ph)*5,Math.cos(a)*rr);uvs.push(u,v);}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const q=i*(M+1)+j;idx.push(q,q+M+1,q+1,q+1,q+M+1,q+M+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(idx);
  const u={t:{value:0},ph:{value:ph},c1:{value:hx(c1)},c2:{value:hx(c2)},I:{value:I}};auroraU.push(u);
  const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false,
   vertexShader:`uniform float t,ph;varying vec2 vu;void main(){vu=uv;vec3 p=position;float w=sin(uv.x*25.+t*.35+ph)*11.+sin(uv.x*61.-t*.6)*4.;p.xz+=normalize(p.xz)*w*(.6+uv.y*.7);p.y+=sin(uv.x*17.+t*.25+ph)*7.*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform float t,ph,I;uniform vec3 c1,c2;varying vec2 vu;
float h1(float x){return fract(sin(x*127.1+ph)*43758.5453);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
void main(){float u=vu.x,v=vu.y;float rays=pow(n1(u*300.+t*.9)*.55+n1(u*95.-t*.45)*.45,1.5);float fold=.5+.5*sin(u*42.+t*.7+sin(u*13.-t*.3)*2.);
 float edge=smoothstep(0.,.05,v)*exp(-v*2.8)*1.5+smoothstep(0.,.3,v)*smoothstep(1.,.3,v)*.32;float ends=smoothstep(0.,.14,u)*smoothstep(1.,.86,u);float puls=.8+.2*sin(t*.5+u*6.+ph);
 vec3 col=mix(c1,c2,smoothstep(.18,.8,v));col+=vec3(.9,.25,.6)*smoothstep(.05,0.,v)*.7;float a=edge*(.3+.8*rays)*(.55+.45*fold)*ends*I*puls;gl_FragColor=vec4(col,clamp(a,0.,1.));}`});
  const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=-5;P.add(me);};
 curtain(PI-1.25,PI+.85,390,70,170,0,0x4dffa0,0x9a5cff,1.05);
 curtain(PI-.35,PI+1.7,330,105,150,2.1,0x38f0b0,0xc06cff,.85);
 curtain(PI-1.9,PI-.6,300,140,120,4.2,0x60ff90,0x6a7cff,.7);
 curtain(PI/2-.9,PI/2+.7,360,95,140,1.3,0x44f8a8,0xb060ff,.6);
 curtain(-.8,.9,380,85,150,3.3,0x58ffa0,0xa860ff,.65);
 curtain(-PI/2-.8,-PI/2+.9,360,100,140,5.1,0x3cf0c0,0x8a64ff,.6);
 // ---------- SHIP (local: x across, y up from deck, z along, bow +z) ----------
 const hullPart=(t0,tl,D,sx=1)=>{const g=new THREE.SphereGeometry(1,48,10,0,2*PI,t0,tl),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x*SHB/2*hullF(z)*sx,y*D+z*z*1.3,z*SHL/2*sx);}g.computeVertexNormals();return g;};
 const sb=new Bld(),hullM=GL(0x231914,.45,.05,{map:rep(TXS.plank,2,10),envMapIntensity:.45}),creamM=GL(0xece0c4,.5,0,{side:THREE.DoubleSide,envMapIntensity:.4}),goldM=GL(0xe0a83c,.35,.3),capM=GL(0x7a3e22,.45,0),
  deckM=LM(0xc8a880,{map:rep(TXS.plank,1.5,6),side:THREE.DoubleSide}),spar=GL(0xb88a58,.5,0,{map:TX.wood}),canvas=LM(0xf0e6d0),snowM=LM(0xf6faff,{map:snowTx}),ropeM=LM(0x3a2a1e),
  portM=new THREE.MeshBasicMaterial({color:0xffb850}),brass=GL(0xd8a848,.3,.7),blackM=GL(0x1c1c20,.4,.3),houseM=GL(0xe6dcc6,.5,0),iceM=GL(0xbfe8ff,.1,0,{envMapIntensity:.5,emissive:0x0a2846});
 sb.a(hullPart(PI/2,PI/2,4.2),hullM);sb.a(hullPart(PI/2-.3,.3,3.6),creamM);sb.a(hullPart(PI/2+.015,.05,4.2,1.004),goldM);sb.a(hullPart(PI/2+.2,.035,4.2,1.004),goldM);
 {const[,dk]=hullGeo(SHL,SHB*.97,4.2);const q=dk.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),lim=SHB/2*hullF(z/(SHL/2))*.94;if(Math.abs(x)>lim)q.setX(i,Math.sign(x)*lim);const zn=z/(SHL/2);q.setY(i,q.getY(i)+Math.max(0,zn*zn*1.3-.26));}q.needsUpdate=true;dk.computeVertexNormals();sb.a(dk,deckM,[0,.02,0]);}   // deck clamped inside the hull (Dec 17 fix)
 // rail cap along the bulwark top
 for(let i=0;i<64;i++){const u=-1+(i+.5)/32,zn=u,hw=SHB/2*hullF(zn)*.955,y=1.08+zn*zn*1.3,z=zn*SHL/2;for(const s of[-1,1])sb.box(.22,.1,SHL/32+.05,capM,[s*hw,y,z],[0,s*Math.atan2(SHB/2*(hullF(zn+.02)-hullF(zn-.02)),SHL*.02),0]);}
 // masts, yards, furled sails, tops, bowsprit
 const MASTS=[[9,24,13],[-1,27,15],[-10.5,21,11]];
 for(const[z,h,yl]of MASTS){sb.cyl(.2,.34,h,spar,[0,h/2,z],null,12);sb.box(2.2,.18,1.6,spar,[0,h*.52,z]);sb.cyl(.4,.34,.8,spar,[0,h+.1,z],null,10);
  for(const[f,l]of[[.36,yl],[.6,yl*.78],[.82,yl*.55]]){const y=h*f;sb.cyl(.13,.13,l,spar,[0,y,z],[0,0,PI/2],8);sb.cyl(.34,.3,l*.86,canvas,[0,y-.32,z+.05],[0,0,PI/2],10);sb.box(l*.84,.12,.5,snowM,[0,y-.02,z+.05]);}}
 sb.cyl(.16,.3,11,spar,[0,2.6,SHL/2+3.2],[1.15,0,0],10);
 // deckhouse with lit windows, funnel, aft cabin with skylight, wheel
 sb.box(5,2.3,5,houseM,[0,1.15,4.5]);sb.box(5.5,.22,5.5,capM,[0,2.36,4.5]);sb.box(5.3,.35,5.3,snowM,[0,2.6,4.5]);
 for(const s of[-1,1]){for(const z of[3,6])sb.box(.08,.8,1,WIN.lit,[s*2.52,1.35,z]);sb.box(1,.8,.08,WIN.lit,[s*1.2,1.35,7.02]);}sb.box(.9,1.8,.1,capM,[0,.9,1.98]);
 sb.cyl(.6,.6,3.4,blackM,[0,4.2,3.4],null,14);sb.cyl(.62,.62,.6,goldM,[0,5,3.4],null,14);
 sb.box(5.6,1.4,4.2,houseM,[0,.7,-14]);sb.box(6.0,.2,4.6,capM,[0,1.48,-14]);sb.box(5.8,.3,4.4,snowM,[0,1.7,-14]);sb.box(1.6,.6,1.2,WIN.lit,[0,1.9,-13.4]);
 for(const s of[-1,1])for(const z of[-15,-13])sb.cyl(.16,.16,.1,portM,[s*2.82,.8,z],[0,0,PI/2],12);
 sb.tor(.6,.06,spar,[0,2.9,-11.6]);sb.cyl(.08,.08,1.6,spar,[0,2.2,-11.6]);for(let k=0;k<8;k++){const a=k*PI/4;sb.cyl(.03,.03,1.4,spar,[0,2.9,-11.6],[0,0,a]);}
 // portholes along both sides (lit) with brass rims
 const PORTS=[];for(let z=-13;z<=13;z+=2.6){const zn=z/(SHL/2),hw=SHB/2*hullF(zn)*.965+.04,y=-.85+zn*zn*1.3*.6;for(const s of[-1,1]){sb.cyl(.2,.2,.14,portM,[s*hw,y,z],[0,0,PI/2],14);sb.tor(.23,.05,brass,[s*hw+s*.04,y,z],[0,PI/2,0]);PORTS.push([s*(hw+.25),y,z]);}}
 // deck clutter: barrels, crates, rope coils, lifeboats, snow piles (DX keeps each item inside the hull, Dec 17 fix: bow items stood outside the hull)
 const DX=(x,z,r=.45)=>Math.sign(x)*Math.min(Math.abs(x),SHB/2*hullF(z/(SHL/2))*.78-r);
 for(const[x0,z]of[[-2.6,-3],[-2.6,-3.8],[1.8,-7.6]]){const x=DX(x0,z);sb.cyl(.32,.32,.85,GL(0x7a4a2a,.5),[x,.43,z],null,12);sb.cyl(.33,.33,.06,blackM,[x,.2,z],null,12);sb.cyl(.33,.33,.06,blackM,[x,.66,z],null,12);sb.sph(.3,snowM,[x,.88,z],[1,.35,1]);}
 for(const[x0,z]of[[2.2,-2.2],[2.9,-2.9]]){const x=DX(x0,z);sb.box(.75,.65,.75,LM(0xc9a06a,{map:TX.wood}),[x,.33,z],[0,R(-.4,.4),0]);}
 for(const[x0,z]of[[-1.8,-6.5]]){const x=DX(x0,z,.5);for(let k=0;k<4;k++)sb.tor(.38-k*.06,.05,LM(0xd8c090),[x,.07+k*.07,z],[PI/2,0,0]);}
 {const[bh,bd]=hullGeo(5,1.5,.6);for(const s of[-1]){sb.a(bh,GL(0xe8e0cc,.4),[s*3.2,2.1,-5.5]);sb.a(bd,snowM,[s*3.2,2.12,-5.5]);for(const z of[-7.2,-3.8])sb.box(.12,2.1,.12,blackM,[s*3.6,1.05,z]);}}
 for(const[x0,z,s]of[[-3,-9,1],[-3.2,1,.9]]){const x=DX(x0,z,1.1*s);sb.sph(.8*s,snowM,[x,.05,z],[1.4,.4,1]);}
 // icicles along the bulwark and portholes
 const ICI=[];for(let z=-15;z<=15;z+=.55){const zn=z/(SHL/2),hw=SHB/2*hullF(zn)*.955;for(const s of[-1,1])if(rnd()<.7)ICI.push([s*(hw+.05),1.02+zn*zn*1.3,z,R(.5,1.2)]);}
 for(const[x,y,z,l]of ICI)sb.a(new THREE.ConeGeometry(.05,.5*l,5).rotateX(PI),iceM,[x,y-.25*l,z]);
 // rigging: shrouds, stays, bunting lines
 const lineB=(b,a,c,r,m)=>{const A=new V3(...a),C=new V3(...c),d=C.clone().sub(A),L=d.length();const e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d.normalize()));b.a(new THREE.CylinderGeometry(r,r,L,4,1,true),m,[(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2],[e.x,e.y,e.z]);};
 for(const[z,h]of MASTS){const hw=SHB/2*hullF(z/(SHL/2))*.95;for(const s of[-1,1])for(let k=-1.5;k<=1.5;k+=1){lineB(sb,[0,h*.52,z],[s*hw,1.1,z+k*.7-1],.025,ropeM);}for(const s of[-1,1])lineB(sb,[0,h*.9,z],[s*hw,1.1,z-2.5],.02,ropeM);
  for(let y=2;y<h*.5;y+=.7)for(const s of[-1,1]){const f=1-(y-1.1)/(h*.52-1.1);sb.box(.02,.02,2.2*f+.1,ropeM,[s*hw*f,y,z-.5*f])}}
 lineB(sb,[0,24,9],[0,5.6,SHL/2+7.8],.035,ropeM);lineB(sb,[0,27,-1],[0,20,9],.03,ropeM);lineB(sb,[0,21,-10.5],[0,25,-1],.03,ropeM);lineB(sb,[0,15,9],[0,4.2,SHL/2+6],.03,ropeM);lineB(sb,[0,21,-10.5],[0,1.8,-16.5],.03,ropeM);
 // pennants on mast heads (animated separately) + bunting from bowsprit to foremast and mizzen to stern
 const FLAGC=[0xe63946,0xffc83a,0x2a7ad6,0xf4f4f4,0x2aa06a];const flagMs=FLAGC.map(c=>LM(c,{side:THREE.DoubleSide}));
 const bunt=(a,c,n)=>{lineB(sb,a,c,.018,ropeM);for(let i=1;i<n;i++){const u=i/n,p=[lerp(a[0],c[0],u),lerp(a[1],c[1],u)-Math.sin(u*PI)*.4,lerp(a[2],c[2],u)];sb.a(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-.28,0),new THREE.Vector2(.28,0),new THREE.Vector2(0,-.6)])),flagMs[i%5],p,[0,PI/2,0]);}};
 bunt([0,23.5,9],[0,5.4,SHL/2+7.4],18);bunt([0,20.5,-10.5],[0,1.6,-16.8],14);bunt([0,26.5,-1],[0,23.5,9],8);
 const shipG=sb.done(P,INK1,[ropeM,portM,deckM,snowM,...flagMs]);shipG.position.set(0,SHY,0);shipG.rotation.set(.035,PI/2,0);
 const toW=(p)=>new V3(...p).applyEuler(shipG.rotation).add(shipG.position);
 const portGl=PORTS.filter((_,i)=>i%2===0||rnd()<.5).map(p=>glow(shipG,p,0xffa040,1.3,.75));
 for(const z of[3,6])for(const s of[-1,1])glow(shipG,[s*2.8,1.35,z],0xffc060,2.2,.55);
 const mastFl=MASTS.map(([z,h],i)=>{const f=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(2.2,.35),new THREE.Vector2(0,.7)])),flagMs[i]);f.position.set(0,h+.5,z);shipG.add(f);return f;});
 const funnelSmoke=smoke(P,toW([0,6,3.4]).toArray(),{n:12,c:0x8a98b8,rise:2.4,spread:.8,size:1.6,drift:[-.5,.25],op:.45,speed:.7});
 const deckL=new THREE.PointLight(0xffa050,30,20,1.5);deckL.position.copy(toW([3,2.6,4.5]));P.add(deckL);
 // ---------- gangway, lantern path, camp, sled, crates, flags ----------
 const cb=new Bld(),wood=LM(0xb08a60,{map:TX.wood}),woodD=LM(0x6a4a30,{map:TX.wood}),lampM=new THREE.MeshBasicMaterial({color:0xffd080}),crateM=LM(0xc9a06a,{map:TX.wood}),tarpM=LM(0x5a6a4a),tarpM2=LM(0x8a3a2a);
 const gwB=new Bld();{const cb=gwB;const a=toW([-4.6,.05,-3]),c=new V3(-3,gy(-3,10)+.1,10);const d=c.clone().sub(a),L=d.length(),n=Math.ceil(L/.45);const ang=Math.atan2(a.y-c.y,Math.hypot(d.x,d.z));
  for(let i=0;i<n;i++){const u=(i+.5)/n;cb.box(1.3,.08,.42,wood,[lerp(a.x,c.x,u),lerp(a.y,c.y,u),lerp(a.z,c.z,u)],[ang,0,0]);}for(const s of[-.7,.7]){lineB(cb,[a.x+s,a.y+.9,a.z],[c.x+s,c.y+.9,c.z],.04,woodD);lineB(cb,[a.x+s,a.y,a.z],[c.x+s,c.y,c.z],.06,woodD);for(let u=.15;u<1;u+=.28)lineB(cb,[lerp(a.x,c.x,u)+s,lerp(a.y,c.y,u),lerp(a.z,c.z,u)],[lerp(a.x,c.x,u)+s,lerp(a.y,c.y,u)+.9,lerp(a.z,c.z,u)],.035,woodD);}}
 const gwG=gwB.done(P,INK1);
 const LAMPS=[[-1.4,10.6],[-3.6,12.6],[-5.8,13.8],[6.5,12.5],[13,7],[-12,14],[-16,22]];const lampGl=[];
 for(const[x,z]of LAMPS){const y=gy(x,z);cb.cyl(.07,.1,2.4,woodD,[x,y+1.2,z],null,8);cb.box(.6,.07,.07,woodD,[x+.25,y+2.35,z]);cb.box(.26,.34,.26,lampM,[x+.5,y+2.05,z]);cb.cyl(0,.22,.18,blackM,[x+.5,y+2.3,z],null,8);cb.cyl(.15,.15,.04,blackM,[x+.5,y+1.87,z],null,8);lampGl.push(glow(P,[x+.5,y+2.05,z],0xffb860,2.4,.8));}
 for(let i=0;i<LAMPS.length-1;i++)if(i!==2&&i!==4){const[x1,z1]=LAMPS[i],[x2,z2]=LAMPS[i+1];if(Math.hypot(x2-x1,z2-z1)<9)lineB(cb,[x1,gy(x1,z1)+2.3,z1],[x2,gy(x2,z2)+2.3,z2],.02,ropeM);}
 // tents glowing from within
 const doorM=new THREE.MeshBasicMaterial({color:0xffd27a,side:THREE.DoubleSide}),tentM=LM(0xffffff,{map:canvasTx,emissive:0xff6a18,emissiveIntensity:.4}),tentM2=LM(0xffffff,{map:canvasTx,emissive:0xff8a30,emissiveIntensity:.35});
 for(const[[x,z],s,m]of[[TENT,1,tentM],[TENT2,.75,tentM2]]){const y=gy(x,z);cb.a(new THREE.ConeGeometry(2.5*s,3.3*s,4,1).rotateY(PI/4),m,[x,y+1.65*s,z]);cb.a(new THREE.ConeGeometry(.9*s,1.6*s,3,1,true),doorM,[x+.8*s,y+.8*s,z+1.45*s],[0,PI/4,0]);
  cb.cyl(.05,.05,1*s,woodD,[x,y+3.6*s,z],null,6);cb.cyl(.06,.06,1.2*s,blackM,[x-.7*s,y+3*s,z-.4*s],null,6);
  for(let k=0;k<4;k++){const a=k*PI/2+PI/4,sx=x+Math.cos(a)*3.8*s,sz=z+Math.sin(a)*3.8*s;lineB(cb,[x+Math.cos(a)*.3,y+3*s,z+Math.sin(a)*.3],[sx,gy(sx,sz)+.05,sz],.015,ropeM);cb.cyl(.04,.02,.4,woodD,[sx,gy(sx,sz)+.1,sz]);}
  for(let k=0;k<14;k++){const a=k/14*2*PI;if(Math.abs(a-.9)<.5)continue;const r2=2.05*s+R(0,.3);cb.box(R(.5,.8),R(.3,.45),.35,snowM,[x+Math.cos(a)*r2,y+.15,z+Math.sin(a)*r2],[0,-a,0]);}}
 const tentL=new THREE.PointLight(0xff9a40,42,24,1.5);tentL.position.set(TENT[0]+1,1.4,TENT[1]+2.2);P.add(tentL);const tentGl=glow(P,[TENT[0]+.9,.9,TENT[1]+1.6],0xffa040,3.5,.7);
 const stoveSmoke=smoke(P,[TENT[0]-.7,gy(...TENT)+3.6,TENT[1]-.4],{n:9,c:0xa0aac8,rise:1.6,spread:.4,size:.9,drift:[-.4,.2],op:.4,speed:.8});
 // sled with cargo
 {const[x,z]=SLED,y=gy(x,z);for(const s of[-.42,.42]){cb.box(3.4,.06,.08,woodD,[x,y+.06,z+s]);cb.box(.6,.06,.08,woodD,[x+1.9,y+.2,z+s],[0,0,.5]);for(const d of[-1.2,0,1.2])cb.box(.06,.45,.06,wood,[x+d,y+.3,z+s]);cb.box(3.4,.06,.06,wood,[x,y+.52,z+s]);cb.box(.06,.9,.06,wood,[x-1.65,y+.7,z+s],[0,0,-.25]);}
  for(let d=-1.5;d<=1.4;d+=.3)cb.box(.18,.04,.9,wood,[x+d,y+.45,z]);cb.box(.06,.06,.9,wood,[x-1.9,y+1.12,z]);
  cb.box(1.1,.5,.75,crateM,[x-.6,y+.72,z]);cb.box(1,.45,.7,crateM,[x+.6,y+.7,z]);cb.box(2.4,.5,.8,tarpM,[x,y+1.15,z],[0,0,.02]);cb.sph(.4,tarpM2,[x+.9,y+1.3,z],[1.2,.6,1]);for(const d of[-.8,.2,1])cb.box(.04,.04,.86,ropeM,[x+d,y+1.42,z]);}
 // crates, barrels, sacks around gangway foot and camp
 const pile=(x,z,n)=>{for(let i=0;i<n;i++){const s=R(.55,.85),xx=x+R(-1.2,1.2),zz=z+R(-1,1),y=gy(xx,zz);cb.box(s,s*.8,s,crateM,[xx,y+s*.4,zz],[0,R(0,1.5),0]);cb.box(s+.02,.08,s+.02,woodD,[xx,y+s*.4,zz],[0,0,0]);if(rnd()<.45)cb.box(s*.85,s*.7,s*.85,crateM,[xx+.05,y+s*1.15,zz],[0,R(0,1.5),0]);}};
 pile(.4,11,6);pile(-11.5,14.6,5);pile(-3,21.5,3);pile(7,8.4,4);
 for(const[x,z]of[[-2.3,9.4],[1.6,12.6],[-10,19],[-5.6,15.8],[8.2,9.5]]){const y=gy(x,z);cb.cyl(.32,.32,.86,GL(0x7a4a2a,.5),[x,y+.43,z],null,12);for(const h of[.2,.66])cb.cyl(.335,.335,.06,blackM,[x,y+h,z],null,12);cb.sph(.28,snowM,[x,y+.9,z],[1,.3,1]);}
 for(const[x,z,c]of[[-4.5,13.2,0x7a6a4a],[-4.9,12.4,0x8a7a5a],[1.4,10.2,0x7a6a4a]])cb.sph(.38,LM(c),[x,gy(x,z)+.3,z],[1,.75,.9]);
 cb.box(1.8,.12,.9,wood,[-11.5,gy(-11.5,17.5)+.45,17.5]);for(const d of[-.75,.75])cb.box(.1,.45,.8,wood,[-11.5+d,gy(-11.5,17.5)+.22,17.5]);cb.box(.3,.35,.3,GL(0x2a5a8a,.4,.3),[-11.8,gy(-11.5,17.5)+.68,17.5]);
 // pennant poles at the camp and ice front
 const POLES=[[-11,23,0],[-10.5,15,1],[12.5,11,2],[17,4,3],[-19,8,4]];
 for(const[x,z]of POLES){const y=gy(x,z);cb.cyl(.05,.07,4.2,woodD,[x,y+2.1,z],null,8);cb.sph(.08,goldM,[x,y+4.25,z]);for(let k=0;k<6;k++){const a=k*1.05;cb.box(R(.35,.6),R(.25,.4),.3,snowM,[x+Math.cos(a)*.35,y+.12,z+Math.sin(a)*.35],[0,-a,0]);}}
 cb.done(P,INK1,[ropeM,lampM,snowM,doorM]);
 const poleFl=POLES.map(([x,z,i])=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.75,8,1).translate(.65,0,0),flagMs[i%5]);f.position.set(x,gy(x,z)+3.75,z);P.add(f);return f;});
 // ---------- HUSKY TEAM ----------
 const furs=[[0x7e8a9c,0xeeeeF2],[0x3a3a42,0xe8e8ee],[0xb8865a,0xf2ece2],[0xa8acb8,0xf6f6fa],[0x5a4a40,0xe0d8cc]].map(([a,b])=>[LM(a),LM(b)]);const harn=GL(0xd8342a,.4),noseM=GL(0x111111,.2);
 const DOGS=[];const dog=(x,z,ry,f)=>{const[A,B]=furs[f%5],y=gy(x,z),g=G(P,[x,y,z]);g.rotation.y=ry;const b=new Bld();
  b.sph(.34,A,[0,.6,0],[1.45,.95,.9]);b.sph(.26,B,[.3,.52,0],[1.1,1.1,.92]);b.sph(.2,B,[-.05,.42,0],[1.9,.6,.8]);for(const[lx,lz]of[[.32,.14],[.32,-.14],[-.3,.15],[-.3,-.15]]){b.cyl(.07,.06,.46,lx>0?B:A,[lx,.24,lz],null,8);b.sph(.075,B,[lx+.03,.03,lz],[1.3,.6,1]);}
  b.tor(.31,.035,harn,[.16,.6,0],[0,PI/2,0]);b.box(.6,.05,.14,harn,[-.1,.93,0]);const body=b.done(g,INK1);
  const hb=new Bld();hb.sph(.2,A,[0,0,0],[1.1,1,.95]);hb.sph(.15,B,[.1,-.05,0],[1.1,.8,1]);hb.cyl(.07,.1,.24,B,[.22,-.07,0],[0,0,-PI/2],10);hb.sph(.045,noseM,[.34,-.06,0]);for(const s of[-1,1]){hb.a(new THREE.ConeGeometry(.075,.18,6),A,[-.03,.18,s*.09],[s*.2,0,0]);hb.sph(.028,noseM,[.15,.05,s*.085]);}
  const head=hb.done(G(g,[.52,.84,0]),INK1);const tb=new Bld();tb.a(new THREE.TorusGeometry(.17,.065,6,12,PI*1.25),A,[0,.12,0],[0,0,-.2]);tb.sph(.07,B,[.17,.12,0]);const tail=tb.done(G(g,[-.5,.66,0]),INK1);
  DOGS.push([head,tail,R(0,6),g]);};
 let di=0;for(let i=0;i<4;i++)for(const s of[-.6,.6])dog(6.2+i*2.05,SLED[1]+s,R(-.08,.08),di++);dog(14.6,SLED[1],0,di++);dog(-6.4,13.4,2.3,3);dog(-2.6,14.8,-.6,1);
 {const b=new Bld();lineB(b,[SLED[0]+2,gy(...SLED)+.42,SLED[1]],[15,.62,SLED[1]],.025,ropeM);for(let i=0;i<4;i++)for(const s of[-.6,.6])lineB(b,[6.2+i*2.05-.45,.62,SLED[1]+s],[6.2+i*2.05+.4,.62,SLED[1]],.015,ropeM);b.done(P,null);}
 // emperor penguins at the lead edge
 const PENG=[];{const blk=GL(0x15171c,.35,.05),wht=GL(0xf4f2ea,.4),yel=GL(0xffb02a,.35),gr=GL(0x2a2c30,.4);
  for(const[x,z]of[[14,-21.8],[15.4,-22.6],[12.6,-23],[17,-21.6],[18.6,-23.1],[-14,-24.6],[-12.2,-25.2]]){const zz=leadZ(x)+6.2+(z+23)*.5,y=gy(x,zz),g=G(P,[x,y,zz]);g.rotation.y=R(-1.2,1.2)+PI/2;const b=new Bld();
   b.sph(.32,blk,[0,.55,0],[1,1.75,.9]);b.sph(.29,wht,[.08,.52,0],[.8,1.6,.82]);b.sph(.17,blk,[.02,1.15,0]);b.sph(.07,yel,[.06,1.08,.12]);b.sph(.07,yel,[.06,1.08,-.12]);b.a(new THREE.ConeGeometry(.04,.22,6).rotateZ(-PI/2),gr,[.22,1.12,0]);
   for(const s of[-1,1])b.sph(.1,blk,[0,.6,s*.27],[.4,1.6,.3]);b.sph(.09,gr,[.12,.04,0],[1.6,.4,1.6]);b.done(g,INK1);PENG.push([g,R(0,6),g.rotation.y]);}}
 // ---------- ICE: hull collar, pressure ridges, rubble, drifts ----------
 const blkG=[new THREE.BoxGeometry(1,1,1),new THREE.BoxGeometry(1,.45,1.3),new THREE.CylinderGeometry(.5,.62,1,5)].map(g=>{g=g.toNonIndexed();const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=Math.sin(x*12.9+y*78.2+z*37.7)*.12;p.setXYZ(i,x+h,y+Math.sin(x*41+z*13)*.08,z-h);}g.computeVertexNormals();return g;});
 const blkM=GL(0xffffff,.14,0,{flatShading:true,envMapIntensity:.55,emissive:0x0d2c4c,emissiveIntensity:1});const BCOL=[0xd2f0ff,0xa6dcf8,0xeaf8ff,0x86c8ee,0xc0e6fc,0xf2fbff];
 const BL=[[],[],[]];const pushB=(x,z,s,ys,tilt=.6)=>{if(keepOut(x,z)&&shipE(x,z)<1.05)return;BL[Math.floor(rnd()*3)].push([x,gy(x,z)+s*ys*.25,z,s,R(0,6.3),BCOL[Math.floor(R(0,6))],ys,R(-tilt,tilt),R(-tilt,tilt)]);};
 for(let x=-17.5;x<=17.5;x+=.35)for(const sd of[-1,1]){const hw=hullHW(x);for(let k=0;k<2;k++){const z=sd*(hw*.95+R(.1,2.4));if(sd>0&&x>-5&&x<-1)continue;pushB(x+R(-.3,.3),z,R(.4,1.3),R(.5,1.1),.9);}}
 for(let k=0;k<60;k++){const a=R(0,2*PI),x=Math.sin(a)*(SHL/2+R(.5,3)),z=Math.cos(a)*R(0,4.5);pushB(x,z,R(.5,1.4),R(.6,1.2),.9);}
 const RIDGES=[[[-90,-9],[-40,-14],[10,-13.5]],[[40,-47],[100,-40],[170,-28]],[[24,31],[70,40],[130,56]],[[-36,40],[-90,30],[-150,22]],[[-140,-70],[-80,-82],[-20,-92]],[[70,92],[10,118],[-60,126]],[[-200,-150],[-120,-200]],[[180,-150],[230,-60]],[[200,120],[120,200]]];
 for(const pts of RIDGES)for(let s=0;s<pts.length-1;s++){const[a,c]=[pts[s],pts[s+1]],L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.floor(L*3.2);for(let i=0;i<n;i++){const u=i/n,w=R(-2.4,2.4),x=lerp(a[0],c[0],u)+w*(c[1]-a[1])/L,z=lerp(a[1],c[1],u)-w*(c[0]-a[0])/L;const big=Math.max(.3,2.6-Math.abs(w)*.7)*R(.5,1.15);if(!clearC(x,z,2.5)&&big>.8)continue;pushB(x,z,big,R(.5,1.2),.8);}}
 for(let i=0;i<2600;i++){const r=Math.sqrt(rnd())*110,a=R(0,2*PI),x=Math.sin(a)*r,z=Math.cos(a)*r;if(keepOut(x,z)||leadD(x,z)<4.6)continue;const s=R(.12,.55)*(r>40?1.6:1);if(s>.6&&!clearC(x,z,1.5))continue;pushB(x,z,s,R(.4,1),.7);}
 const moundG=new THREE.SphereGeometry(1,14,8,0,2*PI,0,PI/2);const snowMM=LM(0xffffff,{map:snowTx});
 scat(P,moundG,snowMM,900,()=>{const r=Math.sqrt(rnd())*130,a=R(0,2*PI),x=Math.sin(a)*r,z=Math.cos(a)*r;if(keepOut(x,z)||leadD(x,z)<6)return null;return[x,gy(x,z)-.05,z,R(.4,1.6),.62+R(-.3,.3),[0xf4f9ff,0xe6f0fc,0xdceafa][Math.floor(R(0,3))],R(.15,.35)];},0);
 const sastG=new THREE.SphereGeometry(1,10,6).scale(1.8,.22,.45);
 scat(P,sastG,snowMM,2600,()=>{const r=Math.sqrt(rnd())*150,a=R(0,2*PI),x=Math.sin(a)*r,z=Math.cos(a)*r;if(keepOut(x,z)||leadD(x,z)<5.5)return null;return[x,gy(x,z)+.02,z,R(.4,1.2),.62+R(-.15,.15),[0xf8fbff,0xe2eefc,0xd2e4f8][Math.floor(R(0,3))]];},0);
 // ---------- ICEBERGS with glowing cracks ----------
 const bergM=GL(0xffffff,.3,0,{vertexColors:true,flatShading:true,envMapIntensity:.35,emissive:0x0c2a4c,emissiveIntensity:1}),crackM=new THREE.MeshBasicMaterial({map:crackTx,color:0x8aeaff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false,opacity:.9});
 const BERGS=[];const berg=(x,z,H,Rr,tab,ph)=>{const g=new THREE.IcosahedronGeometry(1,3),p=g.attributes.position,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){let vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i);const n=1+.2*Math.sin(vx*5+ph)*Math.sin(vz*4+ph*2)+.1*Math.sin(vy*9+vx*3)+.06*Math.sin(Math.atan2(vz,vx)*7+ph);
   const u=(vy+1)/2;let rad=tab?(1-.18*u):Math.pow(1-u*.92,.85);let yy=u*H;if(tab&&u>.6)yy=H*(.93+.07*Math.sin(vx*6+ph)*Math.sin(vz*5));if(!tab)yy+=Math.sin(vx*7+ph)*H*.05*u;
   p.setXYZ(i,vx*Rr*rad*n,yy-H*.08,vz*Rr*rad*n*(tab?.8:1));c.setHex(u>.82?0xf6fbff:u>.55?0xd6f0ff:u>.3?0x9cd4f6:0x4a98d6);if(Math.sin(vx*9+vz*7+ph)>.75)c.setHex(0x6ab8ee);col.push(c.r,c.g,c.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();const m=add(P,g,bergM,[x,gy(x,z),z]);const ink=new THREE.Mesh(g,INK1);m.add(ink);
  const ck=new THREE.Mesh(g,crackM.clone());ck.scale.setScalar(1.006);ck.position.copy(m.position);P.add(ck);BERGS.push([ck,ph]);
  for(let k=0;k<26;k++){const a=R(0,2*PI),r=Rr*R(.95,1.6);pushB(x+Math.cos(a)*r,z+Math.sin(a)*r,R(1,3.5),R(.5,1),.8);}};
 berg(40,-165,58,30,1,0);berg(-85,-128,72,20,0,1.7);berg(150,-110,36,30,1,3.1);berg(-190,32,62,26,0,2.2);berg(118,150,50,30,1,4.4);berg(-70,192,66,22,0,5.3);berg(232,64,40,28,0,.8);berg(-30,-260,48,40,1,2.7);berg(-160,-210,55,24,0,3.9);
 BL.forEach((L,j)=>L.length&&scatInk(P,blkG[j],blkM,L.length,i=>L[i]));
 // ---------- foreground dressing in every low cam (bottom of frame never bare) ----------
 const FG=[[],[],[]],FM=[],FC=[];
 for(const[name,c]of Object.entries(cams)){if(name==='highWide'||name==='deckView')continue;for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],h=p[1]-gy(p[0],p[2]);if(h>4)continue;const dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L;
  for(let k=0;k<44;k++){const d=R(.9,4.5)*Math.max(h,.7)+R(0,1.8),lat=R(-.45,.45)*d,x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat;if(keepOut(x,z)||leadD(x,z)<4.8)continue;const edge=Math.abs(lat)/d,s=R(.14,.38)*Math.max(h,.8)*(edge>.22?1.5:1);const r=rnd();
   if(r<.55)FG[Math.floor(rnd()*3)].push([x,gy(x,z)+s*.2,z,s,R(0,6.3),BCOL[Math.floor(R(0,6))],R(.5,1),R(-.6,.6),R(-.6,.6)]);else if(r<.9)FM.push([x,gy(x,z)-.04,z,s*R(1.4,2.4),R(0,6),0xf2f8ff,R(.3,.5)]);else if(h<0&&s<.7)FC.push([x,gy(x,z)+.3,z,R(.7,1),R(0,6),0xffffff]);}}}
 FG.forEach((L,j)=>L.length&&scatInk(P,blkG[j],blkM,L.length,i=>L[i]));if(FM.length)scat(P,moundG,snowMM,FM.length,i=>FM[i],0);if(FC.length)scatInk(P,new THREE.BoxGeometry(.6,.6,.6),crateM,FC.length,i=>FC[i]);
 // deck-level foreground for the deck cam: rope coil, lantern, crate on the rail side
 {const b=new Bld();const d=[[-9.2,-2.2],[-6.8,-2.4],[-8,-3.2]];b.cyl(.3,.3,.8,GL(0x7a4a2a,.5),[d[0][0],SHY+.4,d[0][1]],null,12);b.box(.7,.6,.7,crateM,[d[1][0],SHY+.3,d[1][1]],[0,.3,0]);for(let k=0;k<4;k++)b.tor(.36-k*.06,.05,LM(0xd8c090),[d[2][0],SHY+.07+k*.07,d[2][1]],[PI/2,0,0]);b.sph(.6,snowM,[-7.4,SHY,-3.3],[1.5,.45,1]);
  b.box(.26,.34,.26,lampM,[-6.9,SHY+.85,-2.4]);b.done(P,INK1,[lampM]);glow(P,[-6.9,SHY+.85,-2.4],0xffb860,1.6,.8);}
 // ---------- life ----------
 S.tick=t=>{auroraU.forEach(u=>u.t.value=t);funnelSmoke(t);stoveSmoke(t);
  DOGS.forEach(([h,tl,ph],i)=>{h.rotation.z=Math.sin(t*2.2+ph)*.12;h.rotation.y=Math.sin(t*.7+ph)*.25;h.position.y=Math.abs(Math.sin(t*3+ph))*.02;tl.rotation.x=Math.sin(t*7+ph)*.35;});
  PENG.forEach(([g,ph,r0])=>{g.rotation.z=Math.sin(t*3+ph)*.06;g.rotation.y=r0+Math.sin(t*.4+ph)*.3;});
  mastFl.forEach((f,i)=>{f.rotation.y=Math.sin(t*1.7+i)*.35+.3;f.scale.y=1+Math.sin(t*4+i)*.06;});poleFl.forEach((f,i)=>{f.rotation.y=-.6+Math.sin(t*1.9+i*1.3)*.4;f.rotation.x=Math.sin(t*3.1+i)*.08;});
  const fl=.85+.1*Math.sin(t*9)+.05*Math.sin(t*23);tentL.intensity=42*fl;tentGl.material.opacity=.7*fl;deckL.intensity=30*(.9+.1*Math.sin(t*7+1));lampGl.forEach((g,i)=>g.material.opacity=.7+.12*Math.sin(t*6+i*2));portGl.forEach((g,i)=>g.material.opacity=.65+.12*Math.sin(t*5+i));
  BERGS.forEach(([c,ph])=>c.material.opacity=.65+.3*Math.sin(t*.8+ph));};
 S.spots={iceFront:[9,gy(9,8.5),8.5],gangway:[-3,gy(-3,11),11],camp:[-7,gy(-7,20.5),20.5],sled:[3.2,gy(3.2,15.4),15.4],dogTeam:[11,gy(11,19.4),19.4],deck:[-6,SHY+.05,0],leadEdge:[16,gy(16,leadZ(16)+7),leadZ(16)+7],ridge:[-30,gy(-30,-7.5),-7.5]};
 S.cams=cams;
 // story handles (Dec 17): ship group, gangway, penguins, aurora uniforms, ground height
 S.ship=shipG;S.gangway=gwG;S.peng=PENG.map(q=>q[0]);S.aurora=auroraU;S.gy=gy;S.toW=toW;S.portGl=portGl;S.deckL=deckL;
 S.orbit={c:[0,4,3],r:36,h:14};
});

{
// ===== THE SHIP BUILT TO GET TRAPPED (Dec 17). True story: Nansen's Fram (1893-96), frozen into the Arctic ice on purpose.
// Set library (polar) + 3D cast. Build: bash work/fram/build.sh -> fram_short.js (?src=fram_short)
const ui=document.getElementById('ui');
const ss=x=>{x=cl(x);return x*x*(3-2*x);};
const S=useSet('polar');const MOOD0={...S.info.mood};const V3=THREE.Vector3;
const GH=(x,z)=>S.gy(x,z);
S.peng.forEach(p=>p.visible=false);
const SH=S.ship,SH0=SH.position.clone(),SHR0=SH.rotation.clone();
// ----- sky + light moods: bright polar day, aurora night for the drift, golden sun at the end
const SKY=S.sky.children[0].material.uniforms;const SKY0={};for(const k of['top','mid','hor','sc'])SKY0[k]=SKY[k].value.clone();SKY0.sd=SKY.sd.value.clone();SKY0.gl=SKY.gl.value;SKY0.st=SKY.st.value;SKY0.mo=SKY.mo.value;SKY0.cc=SKY.cc.value.clone();SKY0.cs=SKY.cs.value.clone();SKY0.cv=SKY.cv.value;
const AUR0=S.aurora.map(u=>u.I.value);
const DAY={sky:{top:0x2f6cc4,mid:0x86b8ea,hor:0xffd9bf,sd:[.62,.16,-.6],sc:0xfff0d8,gl:.9,st:0,mo:0,cc:0xffffff,cs:0xa8b8d8,cv:.3},aur:0,
 mood:{...MOOD0,sun:0xfff0dc,si:2.5,sd:[.62,.42,-.55],h:1.55,hc:0xd6e8ff,hg:0x8ea4c8,fog:0xcfe0f2,fn:90,ff:640,tint:[1.0,1.0,1.02],css:'saturate(1.18) contrast(1.06) brightness(1.06)',warm:'rgba(255,190,140,.06)',leak:.25,rays:0}};
const GOLD={sky:{top:0x3a4c9c,mid:0xe39aa0,hor:0xffbf78,sd:[.75,.07,-.55],sc:0xffc070,gl:1.3,st:0,mo:0,cc:0xfff0e0,cs:0xc88aa0,cv:.32},aur:0,
 mood:{...MOOD0,sun:0xffd2a8,si:2.4,sd:[.75,.22,-.5],h:1.5,hc:0xffe6e0,hg:0xa8b4d8,fog:0xf4d2c8,fn:90,ff:600,tint:[1.02,.99,.99],css:'saturate(1.15) contrast(1.06) brightness(1.06)',warm:'rgba(255,160,110,.07)',leak:.5,rays:0}};
const NIGHT={sky:null,aur:1,mood:{...MOOD0,si:1.9,h:1.45,css:'saturate(1.18) contrast(1.08) brightness(1.18)'}};
let CURM=null;
function setMood(M){if(CURM===M)return;CURM=M;if(M.sky){const s=M.sky;for(const k of['top','mid','hor','sc','cc','cs'])SKY[k].value.copy(hx(s[k]));SKY.sd.value.set(...s.sd).normalize();SKY.gl.value=s.gl;SKY.st.value=s.st;SKY.mo.value=s.mo;SKY.cv.value=s.cv;}
 else{for(const k of['top','mid','hor','sc','cc','cs'])SKY[k].value.copy(SKY0[k]);SKY.sd.value.copy(SKY0.sd);SKY.gl.value=SKY0.gl;SKY.st.value=SKY0.st;SKY.mo.value=SKY0.mo;SKY.cv.value=SKY0.cv;}
 S.aurora.forEach((u,i)=>u.I.value=AUR0[i]*M.aur);look(M.mood);}
// ----- cast: Nansen (fur hat, navy knit sweater, red scarf), Otto the captain, Lars the crewman, and the doubting explorer
CAST.nansen={title:'Nansen',age:'adult',hs:1.06,skin:0xf2c8a8,eyeC:0x3a6a9a,browC:0xb8884a,hair:{s:'cap',c:0xc89a58,th:1.6},hat:{s:'fur',c:0x5a3a24,f:0xf0e6d4},
 top:{c:0x24406e,mk:'knit',tx:'knit',sl:'long',collar:{c:0xf0e6d4}},bot:{kind:'pants',c:0x6a5a48},shoe:{kind:'boot',c:0x5a3a24,sole:0x2a1a12,laces:0xe8dcc0,shaft:.5},glove:0x3a2a1e,
 acc:[['moustache',{c:0xc89a58,s:1.1}],['scarf',{c:0xc8302a,len:.05}]]};
CAST.otto={...CAST.hank,title:'Otto',hair:{s:'cap',c:0x8a3416,th:1.6},hat:{s:'fur',c:0x1c2a4a,f:0xd8d0c4},top:{c:0x1c2a4a,sl:'long',buttons:{n:4,cols:[.3,-.3],c:0xe0b040},collar:{c:0x1c2a4a}},bot:{kind:'pants',c:0x2a2a30},acc:[['beard',{c:0x8a3416}]]};
CAST.lars={...CAST.bruno,title:'Lars',hat:{s:'fur',c:0x3a3a40,f:0xd8d0c4},top:{c:0x8a3a2a,mk:'knit',tx:'knit',sl:'long'},bot:{kind:'pants',c:0x4a4a52},glove:0x2a2a2a,acc:[['beard',{c:0x5a3a20,s:.9}]]};
const N=mkChar('nansen'),O=mkChar('otto'),GR=mkChar('grumble');
const DECK=G(SH);   // deck crew ride the ship (local: x across, y up, z toward the bow)
const Nd=mkChar('nansen',DECK),Od=mkChar('otto',DECK),Ld=mkChar('lars',DECK);
const ALLC=[N,O,GR,Nd,Od,Ld];
// ----- textures
const nameT=ctex(512,160,(x,w,h)=>{x.clearRect(0,0,w,h);x.font='900 118px Mont';x.textAlign='center';x.textBaseline='middle';x.lineWidth=14;x.strokeStyle='#5a3a12';x.strokeText('FRAM',w/2,h/2+6);x.fillStyle='#f2c54a';x.fillText('FRAM',w/2,h/2+6);});
const stencilT=ctex(256,256,(x,w,h)=>{x.fillStyle='#b88a58';x.fillRect(0,0,w,h);for(let i=0;i<5;i++){x.fillStyle='rgba(90,55,25,.5)';x.fillRect(0,i*52+48,w,5);}for(let i=0;i<600;i++){x.fillStyle=`rgba(80,50,20,${R(.05,.18)})`;x.fillRect(rnd()*w,rnd()*h,R(2,10),1);}
 x.save();x.translate(w/2,h/2);x.rotate(-.06);x.font='900 40px Mont';x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(30,20,12,.85)';x.fillText('JEANNETTE',0,-10);x.font='900 26px Mont';x.fillText('U.S.N.',0,30);x.restore();});
// ----- the Fram's name boards on both bows
{const hullF=zn=>Math.pow(1-Math.min(zn,1),.75)*.98+.02,z0=10.2,hw=z=>4.3*hullF(z/17),tp=Math.atan2(hw(z0+.2)-hw(z0-.2),.4);
 for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.82),new THREE.MeshBasicMaterial({map:nameT,transparent:true,depthWrite:false,side:THREE.FrontSide}));m.position.set(s*(hw(z0)+.32),.95,z0);m.rotation.set(0,s>0?PI/2+tp:-PI/2-tp,0);m.renderOrder=2;SH.add(m);}}
// ----- pressure slabs on the lead side of the hull (world -z), animated
const slabM=GL(0xd8f0ff,.16,0,{flatShading:true,envMapIntensity:.6,emissive:0x0d2c4c,emissiveIntensity:.8});
const SLABS=[];{const g0=new THREE.BoxGeometry(1,1,1,2,2,2).toNonIndexed();const p=g0.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=Math.sin(x*12.9+y*78.2+z*37.7)*.08;p.setXYZ(i,x+h,y+Math.sin(x*41+z*13)*.05,z-h);}g0.computeVertexNormals();
 for(let i=0;i<15;i++){const x=-12+i*1.75+R(-.3,.3),w=R(1.7,2.6),th=R(.35,.6),d=R(1.6,2.6);const m=new THREE.Mesh(g0,slabM);m.scale.set(w,th,d);const ink=new THREE.Mesh(g0,INK1);m.add(ink);m.castShadow=true;scene.add(m);
  const hw=4.3*(x>0?(Math.pow(1-Math.min(x/17,1),.75)*.98+.02):1-.25*Math.pow(Math.min(-x/17,1),3));SLABS.push({m,x,z0:-(hw+d*.5+.15),ph:R(0,6),a:R(.35,.75),w,th,d,del:R(0,.6)});}}
// pressure state: p (0..1 heave), slide (0..1 slabs slip under once the ship rises), shake
function slabs(t,p,slide){for(const s of SLABS){const q=cl(p*1.25-s.del*.4);const y=GH(s.x,s.z0)+lerp(-.4,1.5,q)+.12*Math.sin(t*2.3+s.ph)*q*(1-slide);const tilt=lerp(.05,s.a,q)+.05*Math.sin(t*6+s.ph)*q*(1-slide);
 s.m.visible=true;s.m.position.set(s.x+SH.position.x-SH0.x,y-lerp(0,1.4,slide),s.z0+lerp(0,1.2,q)-lerp(0,.4,slide));s.m.rotation.set(-tilt-slide*.4,.1*Math.sin(s.ph),.08*Math.sin(s.ph*2));}}
// ----- sprites: ice chips, frost, snow puffs, wreck splinters
const sprP=(n,map,o={})=>Array.from({length:n},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,...o}));s.visible=false;s.u=[rnd(),rnd(),rnd()];scene.add(s);return s;});
const CHIP=sprP(60,dotTx,{color:0xeaf8ff}),PUFF=sprP(50,puffTx,{color:0xffffff});let cI=0,pI=0;
function chips(t,t0,p,o={}){const age=t-t0,life=o.life||1.2;if(age<0||age>life)return;const n=o.n||14;for(let i=0;i<n&&cI<CHIP.length;i++){const s=CHIP[cI++],a=i/n*2*PI+s.u[0]*2,v=(o.v||4)*(.5+.6*s.u[1]);
 s.visible=true;s.position.set(p.x+Math.cos(a)*v*age*(o.sx??1),p.y+(o.up||5)*age*(.6+s.u[2])-4.9*age*age,p.z+Math.sin(a)*v*age*(o.sz??1));const q=(o.s||.22)*(1-age/life*.5);s.scale.set(q,q,1);}}
function puffs(t,t0,p,o={}){const age=t-t0,life=o.life||2;if(age<0||age>life)return;const n=o.n||8;for(let i=0;i<n&&pI<PUFF.length;i++){const s=PUFF[pI++],a=i/n*2*PI+s.u[0],v=(o.v||1.5)*(.6+.5*s.u[1]),e=1-Math.exp(-age*2.4);
 s.visible=true;const q=(o.s||1.2)*(.6+e*1.6);s.position.set(p.x+Math.cos(a)*v*e*(o.sx??1),p.y+q*.3+e*(o.up||.8)*(.5+s.u[2]),p.z+Math.sin(a)*v*e*(o.sz??1));s.scale.set(q,q,1);s.material.opacity=(o.op||.45)*(1-age/life)*cl(age*8);}}
// ----- the Jeannette: a sailing ship crushed by the pack (far from the Fram, only shown in its shots)
const JP=new V3(-60,0,-62);JP.y=GH(JP.x,JP.z);
const JE=prop('sailship',{col:0x1c1a1a,col2:0xb02a22});JE.scale.setScalar(.62);scene.add(JE);
const JSL=[];{const g0=new THREE.BoxGeometry(1,1,1);for(let i=0;i<14;i++){const side=i<7?-1:1,k=i%7;const m=new THREE.Mesh(g0,slabM);m.scale.set(R(2.6,3.6),R(.6,1),R(2.2,3));m.add(new THREE.Mesh(g0,INK1));scene.add(m);JSL.push({m,side,x:-9+k*3+R(-.4,.4),ph:R(0,6)});}}
const PLK=[];{const pm=GL(0x6a4628,.5,0,{map:TX.wood});const g0=new THREE.BoxGeometry(1.6,.12,.32);for(let i=0;i<18;i++){const m=new THREE.Mesh(g0,pm);m.add(new THREE.Mesh(g0,INK1));scene.add(m);PLK.push({m,u:[R(-1,1),R(.4,1),R(-1,1),R(0,6)]});}}
// crush(t,t0): squeeze over ~2.6 s from t0; k = how far along (0..1+)
function jeannette(t,t0){const k=cl((t-t0)/2.6),kk=ss(k);JE.visible=true;JE.position.set(JP.x,JP.y+1.3-kk*2.6,JP.z);JE.rotation.set(0,.15,kk*.38+.04*Math.sin(t*9)*k*(1-k));if(JE.tick)JE.tick(t);
 for(const s of JSL){s.m.visible=true;const gap=lerp(8,3.2,kk);s.m.position.set(JP.x+s.x*.9,JP.y+lerp(.1,1.4,kk)+.15*Math.sin(t*3+s.ph)*kk,JP.z+s.side*(gap+.6*Math.sin(s.ph)));s.m.rotation.set(s.side*lerp(.1,.7,kk),.2*Math.sin(s.ph),.15*Math.cos(s.ph));}
 const tb=t0+1.5;if(t>tb)for(const p of PLK){const a=t-tb;if(a>2.4)break;p.m.visible=true;p.m.position.set(JP.x+p.u[0]*3+p.u[0]*a*3,JP.y+2.6+p.u[1]*a*7-4.9*a*a,JP.z+p.u[2]*1.5+p.u[2]*a*2.5);p.m.rotation.set(a*5*p.u[0]+p.u[3],a*3,a*4*p.u[2]);}
 chips(t,tb,new V3(JP.x,JP.y+1.6,JP.z+3),{n:14,v:5,up:5});chips(t,tb+.2,new V3(JP.x+2,JP.y+1.6,JP.z-3),{n:12,v:5,up:5});puffs(t,tb,new V3(JP.x,JP.y+.6,JP.z+3.4),{n:6,v:2,s:1.6});return kk;}
// ----- the clue: a wrecked crate stamped JEANNETTE on a small floe, drifting along the open lead
const FLOE=G(scene);{const b=new Bld();b.cyl(2.2,2.4,.45,LM(0xeef6ff,{map:TX.wood?undefined:undefined}),[0,0,0],null,9);b.box(1.1,.8,.8,LM(0xffffff,{map:stencilT}),[-.2,.62,.1],[0,.4,0]);b.box(1.8,.12,.3,GL(0x6a4628,.5,0,{map:TX.wood}),[.6,.3,-.6],[0,-.5,.08]);
 b.box(1.4,.12,.28,GL(0x6a4628,.5,0,{map:TX.wood}),[.9,.36,.5],[.1,.7,-.05]);b.cyl(.28,.28,.7,GL(0x7a4a2a,.5),[-1.2,.5,-.7],[PI/2,0,.8],10);b.done(FLOE,INK1);}
const leadZ=x=>-31+7*Math.sin(x*.021+.5)+3*Math.sin(x*.063);
function floeAt(t,x0,v){const x=x0+v*t;FLOE.visible=true;FLOE.position.set(x,.05+.06*Math.sin(t*1.3),leadZ(x));FLOE.rotation.set(.03*Math.sin(t*1.1),t*.06,.03*Math.cos(t*.9));return FLOE.position;}
// ----- chart board on an easel at the camp: Siberia -> Greenland, the drift line draws itself
const CHC=document.createElement('canvas');CHC.width=640;CHC.height=480;const CHT=new THREE.CanvasTexture(CHC);CHT.colorSpace=THREE.SRGBColorSpace;let chP=-1;
function drawChart(p){if(Math.abs(p-chP)<.004)return;chP=p;const x=CHC.getContext('2d'),w=640,h=480;x.fillStyle='#efe2c2';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=`rgba(140,100,50,${R(.02,.07)})`;x.fillRect(rnd()*w,rnd()*h,R(2,8),R(1,3));}
 const cx=320,cy=250;x.fillStyle='#b8dcef';x.beginPath();x.arc(cx,cy,190,0,7);x.fill();
 x.fillStyle='#d8c48c';x.strokeStyle='#6a5030';x.lineWidth=3;
 const land=(pts)=>{x.beginPath();pts.forEach(([a,r],i)=>{const X=cx+Math.cos(a)*r,Y=cy+Math.sin(a)*r;i?x.lineTo(X,Y):x.moveTo(X,Y);});x.closePath();x.fill();x.stroke();};
 land([[2.2,230],[2.4,168],[2.7,150],[3.0,175],[3.3,160],[3.6,170],[3.9,186],[4.1,230]]);          // Siberia (left)
 land([[-.95,150],[-.7,118],[-.45,130],[-.25,170],[-.1,230],[-1.25,230]]);                            // Greenland (upper right)
 land([[.3,230],[.5,175],[.8,165],[1.1,180],[1.4,170],[1.7,230]]);                                     // North America (lower right)
 x.fillStyle='#3a2a1a';x.font='900 30px Mont';x.textAlign='center';x.fillText('SIBERIA',cx-205,cy+118);x.fillText('GREENLAND',cx+118,cy-200);x.font='900 26px Mont';x.fillText('NORTH POLE',cx,cy+44);
 x.beginPath();x.arc(cx,cy,7,0,7);x.fill();
 const A=[cx-150,cy+62],B=[cx+128,cy-112],C=[cx-20,cy-40];const pt=u=>[(1-u)*(1-u)*A[0]+2*(1-u)*u*C[0]+u*u*B[0],(1-u)*(1-u)*A[1]+2*(1-u)*u*C[1]+u*u*B[1]];
 x.strokeStyle='#d2281e';x.lineWidth=7;x.setLineDash([16,12]);x.beginPath();const n=Math.floor(60*cl(p));for(let i=0;i<=n;i++){const q=pt(i/60);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]);}x.stroke();x.setLineDash([]);
 x.lineWidth=7;x.strokeStyle='#d2281e';x.beginPath();x.moveTo(A[0]-14,A[1]-14);x.lineTo(A[0]+14,A[1]+14);x.moveTo(A[0]+14,A[1]-14);x.lineTo(A[0]-14,A[1]+14);x.stroke();
 if(p>.98){const q=pt(1);x.fillStyle='#d2281e';x.beginPath();x.arc(q[0],q[1],13,0,7);x.fill();}CHT.needsUpdate=true;}
drawChart(0);
const EASEL=G(scene);const EP=new V3(14.6,0,21.6);EP.y=GH(EP.x,EP.z);{const b=new Bld(),wd=GL(0x7a5434,.5,0,{map:TX.wood});
 b.box(.12,2.6,.12,wd,[-.9,1.25,.25],[-.12,0,.1]);b.box(.12,2.6,.12,wd,[.9,1.25,.25],[-.12,0,-.1]);b.box(.12,2.5,.12,wd,[0,1.2,-.45],[.3,0,0]);b.box(2.3,.1,.16,wd,[0,.82,.34]);
 b.box(2.36,1.8,.08,wd,[0,1.75,.24],[-.12,0,0]);b.a(new THREE.PlaneGeometry(2.2,1.65),new THREE.MeshBasicMaterial({map:CHT}),[0,1.76,.29],[-.12,0,0]);b.done(EASEL,INK1,[]);}
EASEL.position.copy(EP);EASEL.rotation.y=.12;
// ----- hull model on a crate: a straight-sided hull vs a round one, ice blocks slide in
const MODEL=G(scene);const MP=new V3(21.0,0,10.0);MP.y=GH(MP.x,MP.z);const MD={};
{const b=new Bld(),wd=LM(0xc9a06a,{map:TX.wood});b.box(2.6,.9,1.3,wd,[0,.45,0]);b.box(2.7,.08,1.4,LM(0x6a4a30,{map:TX.wood}),[0,.92,0]);b.box(2.5,.06,1.2,LM(0xe8f4ff),[0,.98,0]);b.done(MODEL,INK1);
 const ext=(sh,c)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:18});g.translate(0,0,-.25);const m=new THREE.Mesh(g,GL(c,.3,.05));m.add(new THREE.Mesh(g,INK1));m.castShadow=true;return m;};
 const box=new THREE.Shape();box.moveTo(-.34,.5);box.lineTo(-.3,0);box.lineTo(.3,0);box.lineTo(.34,.5);box.lineTo(-.34,.5);
 const bowl=new THREE.Shape();bowl.moveTo(-.38,.5);bowl.absarc(0,.5,.38,PI,2*PI,false);bowl.lineTo(-.38,.5);
 MD.a=ext(box,0x7a7e88);MD.b=ext(bowl,0x2a2420);for(const[m,x]of[[MD.a,-.65],[MD.b,.65]]){m.position.set(x,1.01,0);MODEL.add(m);}
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(.8,.05,.52),GL(0xe0a83c,.3,.3));stripe.position.set(0,.47,0);MD.b.add(stripe);
 const ib=new THREE.BoxGeometry(.34,.3,.46);MD.ice=[];for(const[x,s]of[[-.65,-1],[-.65,1],[.65,-1],[.65,1]]){const m=new THREE.Mesh(ib,slabM);m.add(new THREE.Mesh(ib,INK1));MODEL.add(m);MD.ice.push({m,x,s});}
 const tagT=s=>ctex(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.lineWidth=18;x.lineCap='round';x.strokeStyle=s?'#2bb04a':'#d8281e';x.beginPath();if(s){x.moveTo(24,66);x.lineTo(54,96);x.lineTo(104,30);}else{x.moveTo(28,28);x.lineTo(100,100);x.moveTo(100,28);x.lineTo(28,100);}x.stroke();});
 MD.tagA=new THREE.Sprite(new THREE.SpriteMaterial({map:tagT(0),transparent:true,depthWrite:false}));MD.tagB=new THREE.Sprite(new THREE.SpriteMaterial({map:tagT(1),transparent:true,depthWrite:false}));
 MD.tagA.position.set(-.65,2.05,0);MD.tagB.position.set(.65,2.05,0);MODEL.add(MD.tagA,MD.tagB);}
MODEL.position.copy(MP);MODEL.rotation.y=.12;
function modelAt(t,t0){MODEL.visible=true;const k=ss((t-t0)/1.1);for(const q of MD.ice){const gap=lerp(.75,.24,k);q.m.position.set(q.x+q.s*gap,1.18,0);q.m.rotation.set(0,0,0);}
 MD.a.scale.set(1-.35*ss((t-t0-1.0)/.4),1,1);if(t-t0>1.0){for(const q of MD.ice.slice(0,2)){q.m.position.x=q.x+q.s*lerp(.24,.16,ss((t-t0-1)/.4));}}
 const up=ss((t-t0-.9)/.6);MD.b.position.y=1.01+.16*up;for(const q of MD.ice.slice(2)){q.m.position.y=1.18-.06*up;q.m.position.x=q.x+q.s*lerp(.24,.3,up);q.m.rotation.z=-q.s*.25*up;}
 const tg=pop(t,t0+1.45,.3);MD.tagA.scale.setScalar(.42*tg);MD.tagB.scale.setScalar(.42*tg);MD.tagA.visible=MD.tagB.visible=tg>0;}
// ----- mooring rope: rail to an ice anchor at the ice front
const ROPE=add(scene,new THREE.CylinderGeometry(.03,.03,1,5).translate(0,.5,0),LM(0xd8c090)),ROPE2=add(scene,new THREE.CylinderGeometry(.03,.03,1,5).translate(0,.5,0),LM(0xd8c090));const ANCH=G(scene);{const b=new Bld();b.cyl(.06,.04,.7,GL(0x2a2a2e,.4,.6),[0,.2,0]);b.tor(.1,.03,GL(0x2a2a2e,.4,.6),[0,.58,0],[0,0,0]);b.done(ANCH,INK1);}
const AP=new V3(10.6,0,9.6);AP.y=GH(AP.x,AP.z);ANCH.position.copy(AP);
function rope(a,b,R=ROPE){R.visible=true;R.position.copy(a);const d=b.clone().sub(a);R.scale.set(1,d.length(),1);R.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());}
// ----- ship motion
const SX=t=>t<2.88?lerp(-15,0,1-Math.pow(1-cl(t/2.88),2.2)):t<63.63?0:5.5*Math.pow(cl((t-63.63)/11.4),1.15)*11.4/6;
const SY=t=>t<55.05?0:2.3*ss((t-55.05)/2.6);
function ship(t){SH.position.set(SH0.x+SX(t),SH0.y+SY(t),SH0.z);let rz=0,rx=SHR0.x;if(t>=52.6&&t<55.6){const a=t-52.6;rz=.018*Math.sin(a*23)*Math.exp(-((a%1.2))*2.2);}
 if(t>=55.05&&t<58.8){rz+=.03*Math.sin((t-55.05)*3)*Math.exp(-(t-55.05)*.8);}if(t<2.88)rz=.012*Math.sin(t*5);
 SH.rotation.set(rx,SHR0.y,SHR0.z+rz);SH.updateMatrixWorld(true);}
const SW=p=>DECK.localToWorld(new V3(...p));
// ----- camera
let SHK=0;
function CAMF(p,l,fov=44,blur=14){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);PU.F.value=Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=blur;PU.whip.value.set(0,0);PU.zoom.value=0;camera.updateProjectionMatrix();}
const V=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
const g1=(x,z,h)=>[x,GH(x,z)+h,z];
// ground character at p, facing a world point
const at=(c,x,z,act,t,face,o={})=>{c.g.visible=true;c.g.position.set(x,GH(x,z),z);if(o.face)faceToward(c,o.face);c.face(face,{look:o.look,blink:true});c.set(act,t,o);};
// deck character at local (x,z) facing a world point
const atD=(c,x,z,act,t,face,o={})=>{c.g.visible=true;c.g.position.set(x,.06,z);if(o.face){const q=DECK.worldToLocal(new V3(...o.face));c.g.rotation.y=Math.atan2(q.x-x,q.z-z);}c.face(face,{look:o.look,blink:true});c.set(act,t,o);};
// ----- shots [start, fn(t,d,u)]
const SHOTS=[
// 1: hook - the ship ploughs into the pack ice, low and close beside it
[0,(t,d,u)=>{setMood(DAY);const x=SH.position.x;chips(t,0,new V3(x+17.5,1.2,-3),{n:16,v:3,up:4,life:2.9,sz:-1});const a=ss(u);
  CAMF([lerp(15,14.2,a),GH(15,-14)+2.0,lerp(-14.5,-13.6,a)],[x+lerp(9,6,a),lerp(4.6,5.2,a),0],lerp(48,46,a),9);SHK=.004;}],
// 2: tied it up - Nansen pulls the mooring line tight at the ice anchor, the ice locks around the hull
[2.88,(t,d,u)=>{setMood(DAY);const rail=S.toW([-4.3,1.15,6.5]);at(N,AP.x-.7,AP.z+.6,'hold',t,t<3.7?'determined':'smug',{face:[rail.x,0,rail.z],look:t<3.7?[AP.x,AP.y+.5,AP.z]:[rail.x,rail.y,rail.z],both:1,high:.25,side:'L'});N.g.updateMatrixWorld(true);const hp=N.handPos('L');rope(rail,hp);rope(hp,AP.clone().add(new V3(0,.58,0)),ROPE2);
  puffs(t,3.85,new V3(5.5,.5,5),{n:8,v:2.2,s:1.1,life:1.9,sx:1.4});chips(t,3.85,new V3(4,1,4.8),{n:10,v:2,up:2.5,life:1.2});
  const a=ss(u);CAMF([lerp(8.4,8.0,a),GH(8.4,6.4)+lerp(1.35,1.6,a),lerp(6.6,6.0,a)],[lerp(AP.x-.5,AP.x-.2,a),lerp(1.35,1.1,a),lerp(AP.z+.6,AP.z+.2,a)],lerp(44,48,a),13);}],
// 3: ice that crushes ships like eggshells - a sailing ship squeezed by the pack
[5.76,(t,d,u)=>{setMood(DAY);const k=jeannette(t,5.4);const a=ss(u);CAMF([JP.x+lerp(20,18,a),JP.y+lerp(1.6,2.4,a),JP.z+lerp(21,19,a)],[JP.x,JP.y+lerp(5.5,4,a),JP.z],44,10);SHK=t>6.9&&t<7.4?.025:.004;}],
// 4: he did it on purpose - Nansen grins in front of his ship
[8.73,(t,d,u)=>{setMood(DAY);at(N,6.2,7.6,'idle',t,t<9.2?'determined':'smug',{face:[9.6,0,11.4],look:[9.6,1.7,11.4]});const p=pop(t,9.25,.3);
  CAMF([lerp(9.3,8.6,p),GH(9,11)+1.65,lerp(11.0,10.3,p)],[6.2,GH(6.2,7.6)+1.55,7.6],lerp(42,36,p),18);}],
// 5: it started with a clue - a wrecked crate on a floe, stamped with a ship's name
[10.53,(t,d,u)=>{setMood(DAY);const p=floeAt(t-10.53,-6,.6);const a=ss(u);CAMF([p.x+lerp(4.2,3.3,a),.9+lerp(.6,.9,a),p.z+lerp(4.6,3.6,a)],[p.x-.2,.75,p.z+.1],44,16);}],
// 6: the Jeannette crushed in the ice off Siberia - crane up as she goes down
[12.31,(t,d,u)=>{setMood(DAY);const k=jeannette(t,12.7);const a=ss(u);CAMF([JP.x-lerp(15,19,a),JP.y+lerp(3,11,a),JP.z+lerp(19,22,a)],[JP.x,JP.y+lerp(4.5,2,a),JP.z],44,9);SHK=t>14.1&&t<14.6?.02:0;}],
// 7: three years later, pieces of it turned up in Greenland - the chart, the line draws across the top of the world
[16.47,(t,d,u)=>{setMood(DAY);EASEL.visible=true;drawChart(ss((t-17.3)/2.4));at(N,13.35,22.3,t<17.2?'idle':'point',t,t<18.8?'think':'happy',{face:[14.6,0,29],side:'L',target:[EP.x,EP.y+1.8,EP.z+.3],look:[EP.x,EP.y+1.8,EP.z]});
  const a=ss(u);CAMF([lerp(14.2,14.3,a),GH(14.3,29)+lerp(1.8,1.7,a),lerp(30.0,29.3,a)],[lerp(14.2,14.3,a),GH(14.3,22)+1.45,lerp(22,21.7,a)],lerp(46,44,a),15);}],
// 8: the ice was drifting, right across the top of the world - floes and the wreck crate slide down the lead
[21.11,(t,d,u)=>{setMood(DAY);const p=floeAt(t-21.11+5,-14,1.2);const a=ss(u);CAMF([p.x+lerp(-7,3,a),lerp(3,9,a),p.z+lerp(9,13,a)],[p.x+lerp(.5,3,a),.3,p.z-lerp(0,4,a)],46,10);}],
// 9: Nansen had a wild plan: get stuck on purpose, let the ice carry you (walks in, then points back at the ship)
[24.8,(t,d,u)=>{setMood(DAY);const W0=24.8,P0=[[21.4,1.6],[19.8,6.4]];if(t<27.4){N.g.visible=true;walkTo(N,t-W0,P0,1.35,GH);N.face(t<26.6?'happy':'smug',{blink:true});}
  else at(N,19.8,6.4,t<29.4?'point':'idle',t,t<29.4?'smug':'happy',{face:t<29.4?[0,0,0]:[24,0,9],side:'R',target:[0,7,0],look:t<29.4?[0,6,0]:[24,1.7,9]});
  const a=ss(u),ang=lerp(1.25,.55,a),Rr=lerp(5,6.2,a),cx=19,cz=5.2;CAMF([cx+Math.sin(ang)*Rr,GH(cx,cz)+lerp(1.5,1.9,a),cz+Math.cos(ang)*Rr],[lerp(N.g.position.x,17.8,a),lerp(1.5,2.6,a),lerp(N.g.position.z,5.0,a)],44,lerp(14,10,a));}],
// 10: a famous explorer called it an illogical scheme of self-destruction
[31.36,(t,d,u)=>{setMood(DAY);at(GR,3.6,8.2,'talk',t,'angry',{face:[5.2,0,12.4],intensity:1});
  const p=pop(t,33.85,.3);CAMF([lerp(5.6,5.2,ss(u))-.25*p,GH(5.3,12)+1.5,lerp(12.6,12.0,ss(u))-.6*p],[3.6,GH(3.6,8.2)+1.3,8.2],lerp(40,36,p),16);SHK=t>33.85&&t<34.1?.01:0;}],
// 11: so he built a ship with no corners: round like a bowl, nothing for the ice to grab (the hull model)
[35.95,(t,d,u)=>{setMood(DAY);modelAt(t,39.7);at(N,22.55,9.35,t<38.4?'point':'idle',t,t<39.9?'happy':'smug',{face:[21.3,0,15],side:'R',target:[MP.x+.3,MP.y+1.3,MP.z],look:[MP.x+.3,MP.y+1.2,MP.z]});
  const a=ss(u);const tg=new V3(MP.x,MP.y+1.15,MP.z);CAMF([lerp(22.4,21.2,a),GH(21.5,15)+lerp(3.4,3.2,a),lerp(17.0,14.9,a)],[lerp(22.2,tg.x,a),lerp(1.5,tg.y+.15,a),lerp(9.8,tg.z,a)],lerp(44,42,a),16);}],
// 12: in 1893 the Fram froze in - crane up beside her bow
[41.88,(t,d,u)=>{setMood(DAY);const a=ss(u);CAMF([lerp(25,28,a),GH(25,-4)+lerp(.8,10,a),lerp(-3.5,-7,a)],[lerp(10,2,a),lerp(3,5,a),0],lerp(42,46,a),10);
  puffs(t,42.2,new V3(13,.4,-4.6),{n:5,v:1,s:1,life:2.5,op:.4});}],
// 13: then the pressure came: slabs grinding at the hull (low on the lead side)
[44.96,(t,d,u)=>{setMood(DAY);const a=ss(u);CAMF([lerp(15.5,14.5,a),GH(15,-11)+lerp(.75,1.0,a),lerp(-11.5,-10.5,a)],[lerp(4,2,a),lerp(1.6,2.2,a),-4.8],lerp(44,40,a),12);SHK=.008;
  for(const tt of[45.4,46.7,47.9])chips(t,tt,new V3(R(-4,8),1.4,-4.9),{n:8,v:2.5,up:3,life:1});}],
// 14: one chance - Nansen and Otto on deck, holding their breath
[48.99,(t,d,u)=>{setMood(DAY);const cam=SW([lerp(1.9,1.7,ss(u)),1.85,lerp(-1.3,-1.6,ss(u))]);atD(Nd,.5,-4.8,'idle',t,t<50.1?'scared':'shocked',{face:cam.toArray(),look:t<50.1?SW([-4,.2,-5]).toArray():cam.toArray()});atD(Od,-.6,-5.3,'idle',t,'scared',{face:cam.toArray(),look:SW([-5,-.5,-6]).toArray()});
  const p=pop(t,51.4,.3);const tg=SW([.12,1.45,-5]);const c2=cam.clone().lerp(tg,.09*p);CAMF(c2.toArray(),tg.toArray(),lerp(44,40,p),16);SHK=t>51.4&&t<51.7?.008:.002;}],
// 15: creak... groan... - close on the hull as the ice bites
[52.6,(t,d,u)=>{setMood(DAY);const a=ss(u);CAMF([lerp(7.5,6.5,a),lerp(7.2,6.6,a),lerp(-8.6,-8.0,a)],[lerp(-1,-2.5,a),1.1,-4.9],lerp(46,42,a),12);
  SHK=(t>52.6&&t<53.1?.03*(1-(t-52.6)/.5):0)+(t>53.8&&t<54.4?.035*(1-(t-53.8)/.6):0)+.003;chips(t,52.65,new V3(-1,1.6,-4.8),{n:12,v:3,up:4});chips(t,53.85,new V3(2,1.5,-4.9),{n:12,v:3,up:4});}],
// 16: and then the whole ship rose up, right out of the squeeze (wide, low, pulling back)
[55.05,(t,d,u)=>{setMood(DAY);const a=ss(u);CAMF([lerp(5,6,a),lerp(4.2,4.0,a),lerp(-25,-26,a)],[0,lerp(3.4,4.4,a),0],46,8);
  chips(t,55.2,new V3(0,1.6,-5),{n:16,v:4,up:4.5,life:1.4});puffs(t,55.3,new V3(-2,.6,-5.6),{n:8,v:2.4,s:1.6,sx:2.4});puffs(t,55.5,new V3(6,.6,-5.4),{n:6,v:2,s:1.4,sx:2});}],
// 17: for three years it drifted, further north than any ship had ever been (aurora night, high slow orbit)
[58.84,(t,d,u)=>{setMood(NIGHT);const a=ss(u),ang=lerp(-.9,-.15,a);CAMF([Math.sin(ang)*48,lerp(14,24,a),Math.cos(ang)*48+6],[0,lerp(6,9,a),0],46,6);}],
// 18: in 1896 the Fram broke free - golden sun, bow ploughing out through the ice
[63.63,(t,d,u)=>{setMood(GOLD);const x=SH.position.x;chips(t,63.7,new V3(x+17.3,1.6,0),{n:20,v:4,up:4.5,life:1.6,sx:.6});chips(t,64.9,new V3(x+17.6,1.6,0),{n:16,v:4,up:4,life:1.4,sx:.6});
  const a=ss(u);CAMF([x+lerp(30,27,a),GH(x+30,-10)+lerp(1.4,1.8,a),lerp(-11,-9,a)],[x+lerp(14,10,a),lerp(3.5,4.5,a),0],lerp(44,42,a),10);}],
// 19: every man came home alive - the crew cheer on deck
[66.77,(t,d,u)=>{setMood(GOLD);const cam=SW([lerp(-.15,-.05,ss(u)),2.5,lerp(-1.75,-2.0,ss(u))]);const cf=cam.toArray();atD(Nd,.45,-4.9,'cheer',t,'laugh',{face:cf,look:cf,intensity:1});atD(Od,-.45,-5.2,'cheer',t+.3,'happy',{face:cf,look:cf});atD(Ld,-.1,-6.9,'wave',t,'happy',{face:cf,look:cf,side:'R'});
  CAMF(cf,SW([0,1.3,-5.6]).toArray(),50,14);}],
// 20: the ship built to get trapped was the one the ice couldn't hold - the opening framing, now golden, pulling back
[68.88,(t,d,u)=>{setMood(GOLD);const x=SH.position.x;const a=ss(u);CAMF([x+lerp(18.5,26,a),GH(x+19,-13)+lerp(.7,2.4,a),lerp(-12.5,-19,a)],[x+lerp(3,1,a),lerp(5.5,7,a),0],lerp(42,50,a),9);
  chips(t,69,new V3(x+17.5,1.4,-2.8),{n:10,v:2.5,up:3,life:2.2,sz:-1});}],
// 21: would you have joined his crew? - Nansen waves the viewer aboard
[72.95,(t,d,u)=>{setMood(GOLD);const cam=SW([1.4,1.62,lerp(-2.0,-2.3,ss(u))]);const cf=cam.toArray();atD(Nd,.85,-4.7,t<73.6?'idle':'wave',t,'happy',{face:cf,look:cf,side:'R'});
  CAMF(cf,SW([.85,1.55,-4.7]).toArray(),40,16);}],
];
const FIN=75.2,CUTS=SHOTS.map(s=>s[0]).slice(1);
// ----- captions (house style: 2-3 word phrases, key words yellow)
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?:]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/purpose|eggshells|clue|Jeannette|Greenland|drifting|stuck|self-destruction|corners|bowl|pressure|chance|over|Creak|Groan|rose|three|free|alive|trapped|crew/i;
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:70%;font-size:80px;-webkit-text-stroke:12px #15100c;';ui.appendChild(capEl);
const CAPHI=[[8.73,10.53],[31.36,35.95],[48.99,52.6],[66.77,68.88],[72.95,99]];
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(t>=74.1)c=PHR[PHR.length-1];if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;
 capEl.style.top=CAPHI.some(([a,b])=>t>=a&&t<b)?'80%':'70%';capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('1893',50,20,84,42.1,44.9,0);label('3 YEARS',50,20,76,59.4,63.5,1);label('1896',50,20,84,63.9,66.7,0);
const HIDE=[JE,FLOE,EASEL,MODEL,ROPE,ROPE2,DECK];
function update(t){
  for(const g of HIDE)g.visible=false;DECK.visible=true;for(const c of ALLC)c.g.visible=false;for(const a of[CHIP,PUFF])a.forEach(s=>s.visible=false);for(const s of JSL)s.m.visible=false;for(const p of PLK)p.m.visible=false;cI=pI=0;SHK=0;
  ship(t);const sp=t<44.96?0:t<55.05?ss((t-44.96)/3):1,sl=t<55.05?0:ss((t-55.05)/2.2);slabs(t,sp,sl);S.gangway.visible=!(t>=55.05);
  let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0])i++;const a=SHOTS[i][0],b=i+1<SHOTS.length?SHOTS[i+1][0]:FIN;
  SHOTS[i][1](t,t-a,cl((t-a)/(b-a)));
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK*4;camera.position.y+=Math.cos(t*83)*SHK*4;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){if(j%3===2)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();
  setTick(t,camera.position.y-GH(camera.position.x,camera.position.z)>12);
  caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*cl((o.b-t)/.12);o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
  const fd=document.getElementById('fade');if(fd)fd.style.opacity=0;
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[6.9,'creak'],[7.0,'thud'],[9.3,'pop'],[14.1,'creak'],[14.2,'thud'],[19.7,'ding'],[33.85,'thud'],[39.9,'creak'],[40.6,'ding'],[45.4,'creak'],[46.7,'clank'],[51.4,'thud'],[52.62,'creak'],[53.82,'thud'],[55.2,'sparkle'],[63.75,'clank'],[66.9,'ding']];
window.PURE=1;window.FIN=FIN;
window.STAT=()=>renderer.info.render;window.ready=true;
}
