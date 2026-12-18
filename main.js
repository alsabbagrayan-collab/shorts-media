import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.187.0/+esm';
import {mergeGeometries} from 'https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/utils/BufferGeometryUtils.js/+esm';
import {RoomEnvironment} from 'https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/environments/RoomEnvironment.js/+esm';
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
// ===== trains. Local +z is forward.
const C={green:GL(0x1f7a3e),blue:GL(0x1f4fa8),black:GL(0x1b1d22,.32,.3),iron:GL(0x3a3d44,.45,.5),brass:GL(0xf0b429,.18,.85),copper:GL(0xd8743a,.2,.8),red:GL(0xb8201a,.3),steel:GL(0xc8ced6,.25,.8),gold:LM(0xf2c84b),cream:GL(0xfff0cf,.4),lamp:new THREE.MeshBasicMaterial({color:0xfff6d0}),coal:LM(0x17171a),roof:LM(0xcfd2d4),dark:LM(0x2b2724),wood:LM(0xffffff,{map:TX.wood})};
function wheelG(r,col,sp=12,w=.13){const b=new Bld();b.cyl(r,r,w,C.iron,[0,0,0],[0,0,PI/2],36,true);b.tor(r-.03,.055,C.steel,[w/2,0,0],[0,PI/2,0]);b.tor(r-.12,.05,col,[w/2-.02,0,0],[0,PI/2,0]);b.cyl(.15,.15,w+.1,col,[0,0,0],[0,0,PI/2]);b.cyl(.06,.06,w+.2,C.brass,[0,0,0],[0,0,PI/2]);
  for(let i=0;i<sp;i++){const a=i/sp*2*PI;b.box(.06,r-.15,.06,col,[w/2-.04,Math.cos(a)*r/2,Math.sin(a)*r/2],[a,0,0]);}b.box(.08,.34,.26,col,[w/2,-r*.62,0]);return b.geos();}
const mk=(P,geos,ink=INK1)=>{const g=G(P);for(const[ge,m]of geos){add(g,ge,m);if(ink)g.add(new THREE.Mesh(ge,ink));}return g;};
const WBig=wheelG(.86,C.red,14),WSm=wheelG(.46,C.red,9),WC=wheelG(.43,C.dark,8);
function setWheels(g,list,geos,y){for(const[x,z,r]of list){const w=mk(g,geos);w.position.set(x,y??r+.46,z);if(x<0)w.rotation.y=PI;const h=G(g);w.r=r;w.s=x<0?-1:1;g.W=g.W||[];g.W.push(w);}}
function loco(main){const g=G(scene);const b=new Bld(),A='x';
  b.box(1.5,.4,7.2,C.black,[0,1.15,0]);b.box(2.5,.1,7.3,C.black,[0,1.5,0]);for(const s of[-1,1])b.box(.04,.1,7.3,C.gold,[s*1.26,1.5,0]);
  const bx=(rt,rb,h,m,y,z,seg=32)=>b.cyl(rt,rb,h,m,[0,y,z],[PI/2,0,0],seg);
  bx(.78,.78,4.4,main,2.4,.6);for(const z of[-1.2,-.2,.9,1.9]){bx(.8,.8,.1,C.brass,2.4,z);}bx(.83,.83,1.0,C.black,2.4,3.2);bx(.86,.86,.08,C.brass,2.4,2.7);
  bx(.68,.74,.14,C.iron,2.4,3.75);bx(.1,.1,.14,C.steel,2.4,3.86);b.box(.62,.05,.05,C.steel,[0,2.4,3.92],[0,0,.6]);b.box(.4,.06,.08,C.steel,[-.45,2.65,3.8]);b.box(.4,.06,.08,C.steel,[-.45,2.15,3.8]);
  for(let i=0;i<14;i++){const a=i/14*2*PI;b.sph(.03,C.steel,[Math.cos(a)*.76,2.4+Math.sin(a)*.76,3.71]);}
  b.lat([[.34,0],[.26,.12],[.23,.75],[.3,.8],[.36,.86],[.36,.98],[.28,1.02]],C.black,[0,3.15,3.2]);b.lat([[.24,.72],[.31,.78],[.38,.86],[.38,1.0],[.29,1.05]],C.copper,[0,3.16,3.2]);
  b.lat([[.42,0],[.36,.1],[.34,.4],[.3,.58],[.18,.72],[0,.76]],C.brass,[0,3.1,1.1]);b.lat([[.3,0],[.22,.12],[.16,.5],[.2,.62],[.12,.66]],C.brass,[0,3.12,-.7]);b.cyl(.03,.03,.5,C.brass,[.3,3.4,-1.5]);b.sph(.06,C.brass,[.3,3.68,-1.5]);
  b.box(1.75,1.6,1.0,main,[0,2.35,-1.75]);b.cyl(.88,.88,1.0,main,[0,2.75,-1.75],[PI/2,0,0]);
  // cab
  for(const s of[-1,1]){b.box(.08,1.05,1.7,main,[s*1.2,2.07,-2.95]);b.box(.1,.06,1.7,C.brass,[s*1.2,2.62,-2.95]);b.box(.1,1.2,.12,main,[s*1.2,3.1,-2.15]);b.box(.1,1.2,.1,main,[s*1.2,3.1,-3.75]);b.box(.02,.7,1.2,C.gold,[s*1.25,2.05,-2.95]);b.box(.02,.6,1.1,main,[s*1.262,2.05,-2.95]);}
  b.box(2.4,1.2,.08,main,[0,3.1,-2.15]);for(const s of[-.7,.7]){b.cyl(.28,.28,.1,C.brass,[s,3.15,-2.1],[PI/2,0,0]);b.cyl(.22,.22,.12,C.lamp,[s,3.15,-2.1],[PI/2,0,0]);}
  b.a(new THREE.CylinderGeometry(2.6,2.6,1.95,24,1,false,-.5,1.0),C.black,[0,1.35,-2.95],[PI/2,PI,0]);b.a(new THREE.BoxGeometry(2.6,.1,1.95),C.black,[0,3.72,-2.95]);b.box(2.3,.1,1.8,C.wood,[0,1.55,-2.95]);b.box(1.5,1.5,.1,C.copper,[0,2.4,-2.3]);
  // splashers
  for(const s of[-1,1])for(const z of[-1.0,1.1]){b.a(new THREE.CylinderGeometry(.96,.96,.3,24,1,false,0,PI),main,[s*.98,1.45,z],[0,0,PI/2]);b.a(new THREE.TorusGeometry(.93,.045,6,24,PI),C.brass,[s*1.14,1.45,z],[0,PI/2,0]);}
  // front
  b.box(2.6,.5,.16,C.red,[0,1.2,3.7]);for(const s of[-1,1]){b.cyl(.1,.14,.4,C.black,[s*.85,1.2,3.95],[PI/2,0,0]);b.cyl(.27,.27,.08,C.steel,[s*.85,1.2,4.18],[PI/2,0,0],26);b.box(.28,.36,.26,C.brass,[s*.95,1.75,3.6]);b.cyl(.13,.13,.06,C.lamp,[s*.95,1.75,3.75],[PI/2,0,0]);b.box(.1,.5,.1,C.iron,[s*.72,.75,3.75]);
    b.cyl(.34,.34,1.1,main,[s*1.1,1.0,2.6],[PI/2,0,0]);b.cyl(.36,.36,.1,C.brass,[s*1.1,1.0,3.16],[PI/2,0,0]);}
  b.box(.14,.2,.3,C.steel,[0,1.15,3.9]);
  const body=b.done(g,INK1,[C.lamp]);
  setWheels(g,[[-.82,-1.0,.86],[.82,-1.0,.86],[-.82,1.1,.86],[.82,1.1,.86]],WBig);setWheels(g,[[-.8,2.6,.46],[.8,2.6,.46],[-.8,-2.7,.46],[.8,-2.7,.46]],WSm);
  g.rods=[-1,1].map(s=>{const q=new Bld();q.box(.08,.14,2.4,C.steel,[0,0,0]);for(const z of[-1.05,1.05])q.cyl(.13,.13,.12,C.steel,[0,0,z],[0,0,PI/2]);const m=q.done(g);m.s=s;return m;});
  g.pist=[-1,1].map(s=>{const q=new Bld();q.box(.07,.1,1.9,C.steel,[0,0,-.95]);const m=q.done(g);m.s=s;return m;});
  // tender
  const tb=new Bld();tb.box(2.4,1.25,3.4,main,[0,2.1,-6]);tb.box(2.5,.1,3.5,C.gold,[0,2.75,-6]);tb.box(2.2,.3,3.6,C.black,[0,1.3,-6]);for(const s of[-1,1]){tb.box(.02,.85,2.8,C.gold,[s*1.21,2.1,-6]);tb.box(.02,.75,2.7,main,[s*1.222,2.1,-6]);}for(let i=0;i<70;i++)tb.a(new THREE.IcosahedronGeometry(R(.12,.26),0),C.coal,[R(-.95,.95),2.8+R(0,.28),-6+R(-1.4,1.4)],[R(0,6),R(0,6),0]);
  tb.done(g,INK1,[C.coal]);setWheels(g,[[-.8,-4.9,.46],[.8,-4.9,.46],[-.8,-7.1,.46],[.8,-7.1,.46]],WSm);
  return g;}
function roll(g,z,x=0){g.position.set(x,0,z);for(const w of g.W)w.rotation.x=w.s*z/w.r;if(g.rods){const a=z/.86,y=Math.cos(a)*-.4,dz=Math.sin(a)*-.4;for(const r of g.rods){const q=r.s>0?[y,dz]:[-y,-dz];r.position.set(r.s*1.02,1.32+q[0],.05+q[1]);}for(const p of g.pist){const q=p.s>0?[y,dz]:[-y,-dz];p.position.set(p.s*1.1,1.05,2.2+q[1]);const l=1;}}}
// --- coach sides painted on a canvas, with real puppet passengers in the windows
function bust(of,beat,ph){const P=pup(of);P.lwFix=1.6;P.g.visible=false;prun(P,ph,[[-9,beat[0],beat[1]]],{});const c=P.c;scene.remove(P.g);return c;}
const PASS=['woman','oldwoman','gent','kid2','farmer','baker2','lady2','old2'];
const OF={gent:{coat:'#6a4a8a',shirt:'#f4efe4',tie:'#c62828',lapel:1,buttons:'#e8c14a',hairS:'side',hair:'#5a3a22',must:'#5a3a22',glove:'#fff',boot:'#2a1a10',stitch:1,cap:'straw'},kid2:{...OUTFIT.kid,cap:'beret',capC:'#7a4a24'},
  lady2:{...OUTFIT.woman,coat:'#d8487a',hair:'#e8b64a',skirtC:'#a83260'},old2:{...OUTFIT.forger,coat:'#8a5a2e',beard:'#e9e5dc',must:'#e9e5dc',hair:'#e9e5dc'},baker2:{...OUTFIT.woman,coat:'#e08a2a',hair:'#2a1a12',skirtC:'#a8601a'},
  guard:{coat:'#1c2f66',shirt:'#fff',tie:'#b3262e',lapel:1,dbl:'#f2c230',rings:'#f2c230',belt:'#2a1a10',cap:'police',capC:'#1c2f66',hairS:'short',hair:'#8a4a22',must:'#8a4a22',glove:'#ffffff',boot:'#1a1210',stitch:1},
  driver:{coat:'#3d6fa8',overalls:'#27466e',collar:'point',collarC:'#3d6fa8',kerchief:'#e5392d',cap:'beret',capC:'#26303f',hairS:'short',hair:'#3a2a20',stubble:1,glove:'#c99a4a',boot:'#2a1a10',stitch:1},
  rival:{coat:'#8a3a2e',overalls:'#4a2a22',collar:'point',collarC:'#8a3a2e',kerchief:'#f2c230',cap:'beret',capC:'#3a2018',hairS:'short',hair:'#1a1210',must:'#1a1210',glove:'#c99a4a',boot:'#2a1a10',stitch:1},
  master:{coat:'#7a1f2b',shirt:'#fff',tie:'#1a1a1a',lapel:1,dbl:'#f2c230',rings:'#f2c230',cap:'police',capC:'#7a1f2b',beard:'#e9e5dc',must:'#e9e5dc',hairS:'short',hair:'#e9e5dc',glove:'#ffffff',boot:'#1a1210',stitch:1}};
for(const n in OF)OUTFIT[n]=OF[n];
const BUST={};for(const[m,bt]of[['calm',['down',{eyes:'happy',smile:.8}]],['scared',['scared',{}]],['happy',['cheer',{eyes:'happy',mouth:1,smile:1}]],['none',null]])BUST[m]=bt&&PASS.map((n,i)=>bust(OUTFIT[n],bt,i*.7+1));
const sideTex=(base,mood)=>ctex(2048,512,(x,w,h)=>{x.fillStyle='#fff0cf';x.fillRect(0,0,w,h*.6);x.fillStyle=base;x.fillRect(0,h*.6,w,h*.4);if(base!=='#6b3a22'){x.fillStyle=base;x.fillRect(0,0,w,h);}
  x.fillStyle='rgba(0,0,0,.13)';x.fillRect(0,h*.92,w,h*.08);x.strokeStyle='#f2c230';x.lineWidth=6;x.strokeRect(10,10,w-20,h-20);x.beginPath();x.moveTo(10,h*.6);x.lineTo(w-10,h*.6);x.stroke();
  const n=6,ww=w/n;for(let i=0;i<n;i++){const X=i*ww+ww*.14,Yw=52,WW=ww*.72,HH=h*.47;x.fillStyle='#5a3418';x.beginPath();x.roundRect(X-12,Yw-12,WW+24,HH+24,20);x.fill();x.strokeStyle='#f2c230';x.lineWidth=5;x.stroke();
   x.save();x.beginPath();x.roundRect(X,Yw,WW,HH,12);x.clip();const g=x.createLinearGradient(0,Yw,0,Yw+HH);g.addColorStop(0,'#ffe2a0');g.addColorStop(1,'#b9763a');x.fillStyle=g;x.fillRect(X,Yw,WW,HH);x.fillStyle='#8a2f2a';x.beginPath();x.roundRect(X+14,Yw+HH*.55,WW-28,HH,16);x.fill();
   if(mood){const c=BUST[mood][(i*3+(base.charCodeAt(2)%3))%8];x.drawImage(c,60,mood==='happy'?250:270,600,600,X+WW/2-190,Yw-6,380,330);}
   x.fillStyle='rgba(255,255,255,.16)';x.beginPath();x.moveTo(X+WW*.1,Yw+HH);x.lineTo(X+WW*.45,Yw);x.lineTo(X+WW*.6,Yw);x.lineTo(X+WW*.25,Yw+HH);x.fill();x.restore();
   x.strokeStyle='rgba(242,194,48,.85)';x.lineWidth=4;x.strokeRect(i*ww+14,h*.66,ww-28,h*.26);x.fillStyle='#f2c230';x.beginPath();x.arc(i*ww+ww-34,h*.63+22,9,0,7);x.fill();x.strokeStyle='rgba(60,25,10,.5)';x.lineWidth=3;x.beginPath();x.moveTo(i*ww,16);x.lineTo(i*ww,h-16);x.stroke();}});
const SIDE={};const sideM=(base,mood)=>SIDE[base+mood]||(SIDE[base+mood]=GL(0xffffff,.35,0,{map:sideTex(base,mood),envMapIntensity:.35}));
const endB=c=>GL(c,.35);
function coach(base,hex,o={}){const g=G(scene),b=new Bld(),body=endB(hex),z0=-4.65,z1=o.slip?3.0:4.65,L=z1-z0,zc=(z0+z1)/2;
  b.box(2.5,2.35,L,body,[0,2.4,zc]);b.box(2.3,.28,9.4,C.dark,[0,1.12,0]);
  {const rs=new THREE.Shape();rs.moveTo(-1.33,0);for(let i=0;i<=14;i++){const a=-1+i/7;rs.lineTo(a*1.33,.5*Math.sqrt(Math.max(0,1-a*a*.96)));}rs.lineTo(1.33,0);b.a(new THREE.ExtrudeGeometry(rs,{depth:9.5,bevelEnabled:false}).translate(0,0,-4.75),C.roof,[0,3.62,0]);}b.box(2.66,.1,9.5,C.roof,[0,3.62,0]);for(let i=0;i<5;i++)b.cyl(.14,.16,.28,C.roof,[0,4.2,-3.8+i*1.9]);
  for(const s of[-1,1]){b.box(.16,.1,9.2,C.wood,[s*1.3,.98,0]);for(const z of[-3.2,3.2]){b.box(.1,.14,2.3,C.black,[s*.98,.98,z]);for(const q of[-.6,.6])b.box(.14,.24,.2,C.iron,[s*.98,.86,z+q]);}}
  for(const z of[-4.7,4.7]){b.box(2.4,.3,.12,C.black,[0,1.1,z]);const q=Math.sign(z);for(const s of[-1,1]){b.cyl(.09,.12,.32,C.black,[s*.8,1.1,z+q*.18],[PI/2,0,0]);b.cyl(.23,.23,.07,C.steel,[s*.8,1.1,z+q*.36],[PI/2,0,0],22);}
    b.tor(.11,.035,C.steel,[0,1.05,z+q*.16],[0,PI/2,0]);}
  b.box(.28,.36,.2,C.red,[.8,1.7,-4.8]);b.cyl(.1,.1,.06,new THREE.MeshBasicMaterial({color:0xff5a3a}),[.8,1.7,-4.92],[PI/2,0,0]);
  // rear windows
  for(const s of[-.62,.62]){b.box(.72,.95,.04,C.gold,[s,2.75,z0-.02]);b.box(.62,.85,.06,C.lamp2,[s,2.75,z0-.025]);}
  if(!o.slip)for(const s of[-.62,.62]){b.box(.72,.95,.04,C.gold,[s,2.75,z1+.02]);b.box(.62,.85,.06,C.lamp2,[s,2.75,z1+.025]);}
  else{// open guard's veranda at the front
    b.box(2.5,.12,1.75,C.wood,[0,1.28,3.8]);b.box(.95,2.0,.06,C.wood,[0,2.3,3.03]);b.box(.5,.6,.08,C.lamp2,[0,2.75,3.04]);b.sph(.06,C.brass,[.36,2.25,3.1]);
    for(const s of[-1,1]){b.cyl(.045,.045,2.3,C.brass,[s*1.18,2.4,4.6]);b.box(.06,.06,1.6,C.brass,[s*1.18,1.88,3.8]);for(let i=0;i<5;i++)b.box(.03,.55,.03,C.black,[s*1.18,1.6,3.2+i*.33]);b.box(.5,.06,.06,C.brass,[s*.95,1.88,4.6]);for(let i=0;i<3;i++)b.box(.03,.55,.03,C.black,[s*(.75+i*.17),1.6,4.6]);b.a(new THREE.BoxGeometry(.5,.08,.08),C.gold,[s*1.0,3.4,4.6],[0,0,s*.7]);}
    b.cyl(.1,.14,.2,C.brass,[-.9,3.3,4.4]);b.sph(.13,C.lamp,[-.9,3.12,4.4]);}
  b.done(g,INK1,[C.lamp,C.lamp2]);
  g.sides=[-1,1].map(s=>{const m=add(g,new THREE.PlaneGeometry(L-.06,2.25),sideM(base,o.mood||'calm'),[s*1.262,2.42,zc]);m.rotation.y=s*PI/2;m.castShadow=false;return m;});
  g.mood=m=>g.sides.forEach(q=>q.material=sideM(base,m));
  setWheels(g,[-1,1].flatMap(s=>[-3.8,-2.6,2.6,3.8].map(z=>[s*.8,z,.43])),WC);
  if(o.slip){const lv=new Bld();lv.cyl(.035,.045,1,C.steel,[0,.5,0]);lv.sph(.1,C.red,[0,1,0]);g.lever=lv.done(g,INK1);g.lever.position.set(.55,1.34,4.1);const bb=new Bld();bb.box(.3,.1,.4,C.iron,[.55,1.38,4.1]);bb.done(g);
    const cb=new Bld();cb.cyl(.04,.07,.75,C.iron,[0,.38,0]);g.col=cb.done(g);g.col.position.set(0,1.34,4.4);const wb=new Bld();wb.tor(.21,.032,C.red,[0,0,0],[PI/2,0,0]);wb.sph(.045,C.brass,[0,0,0]);for(let i=0;i<5;i++){const a=i/5*2*PI;wb.cyl(.016,.016,.2,C.red,[Math.cos(a)*.1,0,-Math.sin(a)*.1],[0,a,PI/2]);}wb.cyl(.025,.025,.1,C.brass,[.21,.06,0]);g.bw=wb.done(g);g.bw.position.set(0,2.12,4.4);
    const hk=new Bld();for(let i=0;i<6;i++)hk.tor(.15,.045,C.brass,[0,0,.2+i*.22],i%2?[PI/2,0,0]:[0,PI/2,0]);hk.box(.16,.24,.3,C.red,[0,0,0]);g.hook=hk.done(g);g.hook.position.set(0,1.08,4.85);}
  return g;}
C.lamp2=new THREE.MeshBasicMaterial({color:0xffd98a});
const A={l:loco(C.green),c:[coach('#6b3a22',0x6b3a22,{mood:'calm'}),coach('#6b3a22',0x6b3a22,{mood:'calm'})]},B={l:loco(C.blue),c:[coach('#274b8f',0x274b8f),coach('#274b8f',0x274b8f)]};
const SC=coach('#a3201b',0x8c1a17,{slip:1}),SY=coach('#e0a11c',0xe0a11c,{slip:1}),SB=coach('#2b7fc4',0x2b7fc4,{slip:1});
const OFF=[-13.3,-23.3],SLIP=-34.4,ALL=[A.l,...A.c,B.l,...B.c,SC,SY,SB];
function train(T,z,x=0){T.l.visible=true;roll(T.l,z,x);T.c.forEach((c,i)=>{c.visible=true;roll(c,z+OFF[i],x);});}
function slip(z,g=SC,x=0){g.visible=true;roll(g,z,x);}
// ===== station (tile n, platform on the left of the track)
function station(n,o={}){const g=G(scene,[0,0,n*TL]);STNS.push({n,g});const fl=new Bld(),b=new Bld(),z0=14,z1=66,L=z1-z0,zc=40;
  const pv=LM(0xffffff,{map:rep(TX.stone,3,16)}),bp=LM(0xffffff,{map:rep(TX.brick,14,.4)}),wh=LM(0xfff8e6),gr=LM(0x1f6b45),bw=LM(0xffffff,{map:rep(TX.brick,3,1)}),ir=GL(0x1f6b45,.4);
  b.box(5.6,1.0,L,bp,[-4.5,.5,zc]);b.box(5.7,.1,L,pv,[-4.5,1.05,zc]);b.box(.34,.11,L,wh,[-1.85,1.055,zc]);b.box(14,.06,L,LM(0xd8c49a),[-14,.03,zc]);
  // building
  b.box(5,4,20,bw,[-10,2.9,zc]);for(let i=0;i<5;i++){const z=zc-8+i*4;if(i%2){b.box(.1,2.4,1.5,gr,[-7.45,2.3,z]);b.box(.12,2.6,.14,wh,[-7.45,2.35,z-.8]);b.box(.12,2.6,.14,wh,[-7.45,2.35,z+.8]);}else{b.a(new THREE.PlaneGeometry(1.7,1.7),MAT.win,[-7.47,3,z],[0,PI/2,0]);b.box(.3,.35,1.8,LM(0x8a4a2a),[-7.35,1.95,z]);for(let q=0;q<9;q++)fl.sph(.13,[LM1.r,LM1.y,LM1.p][q%3],[-7.3,2.22+R(0,.12),z-.75+q*.19]);}}
  const sh=new THREE.Shape([new THREE.Vector2(-3.1,0),new THREE.Vector2(0,2.6),new THREE.Vector2(3.1,0)]);b.a(new THREE.ExtrudeGeometry(sh,{depth:21,bevelEnabled:false}),LM1.slate,[-10,4.85,zc-10.5]);for(const z of[-6,6]){b.box(.8,2,.8,bw,[-10,7,zc+z]);for(const s of[-.2,.2])b.cyl(.13,.16,.5,LM(0xd8743a),[-10+s,8.2,zc+z]);}
  // canopy
  b.box(4.6,.16,26,LM1.slate,[-5.3,4.55,zc],[0,0,-.08]);for(let i=0;i<52;i++)b.a(new THREE.ConeGeometry(.28,.5,4),i%2?wh:gr,[-3.0,4.1,zc-12.75+i*.5],[PI,PI/4,0],[1,1,.7]);b.box(.08,.3,26,wh,[-3.0,4.45,zc]);
  for(let i=0;i<6;i++){const z=zc-12.5+i*5;b.cyl(.06,.075,3.3,ir,[-3.4,2.75,z]);b.cyl(.12,.16,.25,ir,[-3.4,1.22,z]);for(const s of[-1,1])b.a(new THREE.TorusGeometry(.6,.05,6,12,PI/2),ir,[-3.4,3.75,z+s*.02],[0,s>0?PI/2:-PI/2,0]);for(let q=0;q<60;q++){const a=q*2.4,rr2=.3*Math.sqrt(q/60);fl.sph(R(.045,.08),[LM1.g,LM1.r,LM1.g,LM1.p,LM1.g,LM1.y,LM1.g,LM1.wh][q%8],[-3.4+Math.cos(a)*rr2,3.42+R(-.12,.1)-rr2*.4,z+1.6+Math.sin(a)*rr2]);}b.lat([[0,-.2],[.2,-.1],[.27,.08]],LM1.w,[-3.4,3.22,z+1.6]);b.cyl(.012,.012,.8,ir,[-3.4,3.8,z+1.6]);}
  // clock
  b.box(1.0,.08,.08,ir,[-3.0,3.5,zc+12.5]);b.done(g,INK1,[pv,bp,bw,LM1.slate]);fl.done(g,null);
  const ck=G(g,[-2.6,3.2,zc+12.5]);const cb=new Bld();cb.cyl(.55,.55,.2,ir,[0,0,0],[PI/2,0,0],30);cb.cyl(.47,.47,.22,wh,[0,0,0],[PI/2,0,0],30);cb.cyl(.04,.04,1,ir,[0,.8,0]);for(let i=0;i<12;i++)cb.box(.04,.1,.24,C.dark,[Math.sin(i*PI/6)*.4,Math.cos(i*PI/6)*.4,0],[0,0,-i*PI/6]);cb.done(ck);g.hands=[.36,.25].map((l,i)=>{const h=G(ck,[0,0,0]);const m=add(h,new THREE.BoxGeometry(.06,l,.26+i*.01),C.dark,[0,l/2,0]);return h;});
  // props: benches, lamps, trunks, churns
  const fl2=new Bld(),p=new Bld(),lw=LM(0xffffff,{map:TX.wood});for(const z of[24,33,48,57]){for(let i=0;i<3;i++)p.box(.16,.06,2,lw,[-6.6+i*.2,1.55,z]);for(let i=0;i<3;i++)p.box(.05,.14,2,lw,[-6.95,1.75+i*.2,z]);for(const s of[-.8,.8])p.box(.5,.5,.08,ir,[-6.6,1.3,z+s]);}
  for(const z of[17,63]){p.cyl(.06,.1,3.2,ir,[-6.4,2.7,z]);p.box(.45,.6,.45,C.lamp2,[-6.4,4.5,z]);p.a(new THREE.ConeGeometry(.42,.35,4),ir,[-6.4,4.98,z],[0,PI/4,0]);}
  for(const[x,z,w,h,d,c]of[[-5.8,28,.8,.5,1.2,LM1.r],[-5.8,28.1,.7,.35,.9,LM1.y],[-6.2,44,.9,.6,1.3,LM1.w],[-6,44.2,.7,.4,.9,LM1.b],[-5.6,52.5,.8,.55,1.1,LM1.w]]){const y=c===LM1.y?1.6+.18:c===LM1.b?1.7+.2:1.1+h/2;p.box(w,h,d,c,[x,y,z]);for(const s of[-.3,.3])p.box(w+.03,h+.03,.08,C.brass,[x,y,z+s*d]);}
  for(let i=0;i<4;i++)p.lat([[.22,0],[.24,.5],[.14,.68],[.13,.8],[.18,.84]],C.steel,[-6.4+R(-.2,.2),1.1,36.2+i*.5]);
  for(const z of[20,60,30.5,50])for(let q=0;q<26;q++)fl2.sph(R(.08,.14),[LM1.g,LM1.r,LM1.g,LM1.p,LM1.y][q%5],[-7+Math.cos(q)*R(0,.35),1.35+R(0,.4),z+Math.sin(q)*R(0,.5)]);
  p.done(g,INK1);fl2.done(g,null);
  // white picket fence behind the platform ends
  const f=new Bld();for(let i=0;i<36;i++)for(const q of[0,1]){const z=q?51+i*.42:14+i*.42;f.box(.05,.95,.2,wh,[-7.2,1.55,z]);}for(const q of[0,1])for(const y of[1.4,1.8])f.box(.05,.1,15,wh,[-7.25,y,q?58.5:21.5]);f.done(g,null);
  // low trees behind
  forestAt(g);return g;}
const LM1={wh:LM(0xffffff),r:LM(0xd8382f),y:LM(0xf2c230),p:LM(0xe87ab0),g:LM(0x5f9c36),w:LM(0x8a5a30),b:LM(0x2b6fb0),slate:LM(0xffffff,{map:rep(TX.tiles,.4,.4)})};
function forestAt(g){for(let i=0;i<16;i++){const m=add(g,[T1,T2,T3][i%3],new THREE.MeshLambertMaterial({color:TC[i%5],vertexColors:true,map:TX.leaf}),[R(-21,-15),0,i*5+R(-1,1)]);m.scale.setScalar(R(1.2,2));m.rotation.y=R(0,6);const t=add(m,trunkG,trunkM);}}
const SIDEDOOR=GL(0x8c1a17,.35);
// ===== cast
const PU_={};for(const n of['guard','driver','rival','master','woman','kid2','gent','oldwoman','lady2'])PU_[n]=pup(OUTFIT[n]);
const P=PU_;P.porter=pup({...OUTFIT.driver,coat:'#4a7a4a',overalls:'#2f4f35',capC:'#22382a',must:'#5a3a22'});P.gran=pup({...OUTFIT.oldwoman,coat:'#3f7fb0',skirtC:'#27527a'});P.old=pup({...OUTFIT.guard,hair:'#e9e5dc',must:'#e9e5dc'});P.sm60=pup({...OUTFIT.porter2,...OUTFIT.master,coat:'#2f5a46',capC:'#2f5a46',beard:undefined,must:'#8a4a22',hair:'#8a4a22'});let GRD='guard';
const DOORS=G(SC);for(const z of[-3.2,-.6,2.0]){add(DOORS,new THREE.BoxGeometry(.03,2.0,.95),LM(0x3a2012),[-1.275,2.3,z]);const b=new Bld();b.box(.9,2.0,.07,SIDEDOOR,[-.45,0,0]);b.box(.5,.6,.09,C.lamp2,[-.45,.5,0]);b.sph(.05,C.brass,[-.8,-.1,.06]);const d=b.done(DOORS);d.position.set(-1.28,2.3,z-.5);}DOORS.visible=false;const EX=['woman','gent','farmer','lady2','old2','baker2','kid2','oldwoman'].map(n=>pupExtra(n,{lw:1.5}));
station(0);{const s0=STNS[0].g;for(const n of[24,25,26]){const g=s0.clone();g.position.z=n*TL;scene.add(g);STNS.push({n,g});}}
// ===== effects
const puffT=ctex(256,256,(x,w,h)=>{const cs=[];for(let i=0;i<9;i++){const a=i/9*2*PI;cs.push([128+Math.cos(a)*52,128+Math.sin(a)*46,R(42,60)]);}cs.push([128,128,70]);for(const[d,c,q]of[[0,'#9a9fb6',4],[0,'#b9bccb',0],[-9,'#e2e4ee',-3],[-18,'#ffffff',-12]]){x.fillStyle=c;for(const[a,b,r]of cs){x.beginPath();x.arc(a+d*.6,b+d,Math.max(2,r+q),0,7);x.fill();}}});
const dotT=ctex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
const spr=(n,map,o={})=>Array.from({length:n},(_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false,...o}));s.visible=false;s.u=[rnd(),rnd(),rnd()];scene.add(s);return s;});
const STM=[spr(38,puffT),spr(38,puffT)],DST=spr(26,puffT),SPK=spr(70,dotT,{color:0xffb13a,alphaTest:.35,depthWrite:true,blending:THREE.AdditiveBlending});
function steam(q,t,zf,x=0,o={}){const N=38,rate=o.rate||11,life=N/rate;STM[q].forEach((s,i)=>{const age=((t*rate+i)%N)/rate,tb=t-age;const z=(o.zfree?zf(t):zf(tb))+3.2;s.visible=true;const e=1-Math.exp(-age*1.5);s.position.set(x+(s.u[0]-.5)*(.3+age*1.2)+age*(o.dx||.4),4.3+e*2.6*(o.up||1)+age*.35,z+(s.u[1]-.5)*.7);const sc=(.6+e*2.6)*(o.s||1)*(.8+.4*s.u[2]);s.scale.set(sc,sc,1);s.material.rotation=s.u[0]*6+age;s.material.opacity=cl(age*9)*Math.pow(1-age/life,1.3)*.95;});}
function dust(t,x,y,z,o={}){DST.forEach((s,i)=>{const a=fr(t*(o.rate||1.4)+s.u[0]);s.visible=true;s.position.set(x+(s.u[1]-.5)*(o.w||2)+(o.vx||0)*a,y+a*(o.up||1.2),z+(s.u[2]-.5)*(o.d||2)-a*(o.vz||0));const q=(.3+a*1.4)*(o.s||1);s.scale.set(q,q,1);s.material.opacity=(1-a)*(o.op||.7)*cl(a*8);});}
function sparks(t,list,vz=-9){SPK.forEach((s,i)=>{const a=fr(t*2.6+s.u[0]),p=list[i%list.length];s.visible=true;s.position.set(p[0]+(s.u[1]-.6)*1.5*a-.15*a,p[1]+(1.6+2*s.u[2])*a*.55-2.6*a*a*.5+.02,p[2]+vz*a*.35*(0.5+s.u[2]));const q=.12*(1-a)+.05;s.scale.set(q,q*1.2,1);s.material.opacity=(1-a);s.material.color.setHex(a<.3?0xfff1b0:0xff9a2a);});}
// hundred-coaches yard
const YARD=G(scene,[-3000,0,0]);{const gm=add(YARD,new THREE.PlaneGeometry(1700,1700),LM(0x86bb45,{map:rep(TX.grass,290,290)}));gm.rotation.x=-PI/2;gm.position.y=-.02;const tb=new Bld(),bl=LM(0x9a9084,{map:rep(TX.ballast,2,120)});for(let i=0;i<16;i++){tb.box(3.4,.16,420,bl,[(i-7.5)*5,.08,0]);for(const s of[-.72,.72])tb.box(.1,.12,420,C.steel,[(i-7.5)*5+s,.3,0]);tb.box(1.0,.5,420,MAT.stone,[(i-7.5)*5+2.5,.25,0]);}tb.done(YARD,null);
 const mkI=(b,n,tint)=>b.geos().flatMap(([g,m])=>[m,INK2].map(mat=>{const im=new THREE.InstancedMesh(g,mat,n);im.castShadow=mat!==INK2;im.frustumCulled=false;YARD.add(im);return im;}));
 const cb=(main,top)=>{const b=new Bld(),w=LM(main),c=LM(top),rf=LM(0xcfd2d4),dk=LM(0x26221f);b.box(2.5,1.1,9.3,w,[0,1.75,0]);b.box(2.5,1.3,9.3,c,[0,2.95,0]);const rs=new THREE.Shape();rs.moveTo(-1.35,0);for(let q=0;q<=10;q++){const a=-1+q/5;rs.lineTo(a*1.35,.12+.45*Math.sqrt(Math.max(0,1-a*a)));}rs.lineTo(1.35,0);b.a(new THREE.ExtrudeGeometry(rs,{depth:9.6,bevelEnabled:false}).translate(0,0,-4.8),rf,[0,3.58,0]);b.box(2.2,.6,9,dk,[0,.95,0]);for(const s2 of[-1,1])for(const z of[-3.2,3.2])b.cyl(.45,.45,.2,dk,[s2*.9,.65,z],[0,0,PI/2],12);for(const s2 of[-1,1])for(let q=0;q<6;q++)b.box(.06,.95,1.1,C.lamp2,[s2*1.25,2.85,-3.8+q*1.52]);for(const s2 of[-.6,.6]){b.box(.75,.9,.06,C.lamp2,[s2,2.85,4.66]);b.cyl(.22,.22,.3,C.steel,[s2*1.3,1.2,4.8],[PI/2,0,0],12);}b.box(2.54,.1,9.34,C.gold,[0,2.3,0]);return b;};
 const lb=new Bld();{const m=LM(0x2a8a4a);lb.cyl(.85,.85,5,m,[0,2.3,1],[PI/2,0,0],18);lb.cyl(.9,.9,1,C.black,[0,2.3,3.6],[PI/2,0,0],18);lb.cyl(.35,.28,1.1,C.black,[0,3.6,3.4]);lb.cyl(.4,.36,.25,C.copper,[0,4.2,3.4]);lb.sph(.42,C.brass,[0,3.2,1]);lb.box(2.4,2.2,2,m,[0,2.6,-2.6]);lb.box(2.7,.15,2.3,C.black,[0,3.8,-2.6]);lb.box(2.4,.5,8,C.black,[0,1.2,0]);lb.box(2.5,.6,.2,C.red,[0,1.2,4.1]);lb.box(2.3,1.6,3,m,[0,2,-6]);lb.box(2,.5,2.6,C.coal,[0,2.9,-6]);for(const s2 of[-1,1])for(const z of[-1.2,1,3,-5,-7])lb.cyl(.6,.6,.2,C.red,[s2*.95,.75,z],[0,0,PI/2],14);}
 const RED=mkI(cb(0xa3201b,0xb8302a),96),BRN=mkI(cb(0x6b3a22,0xffe9c0),64),LOC=mkI(lb,64);
 YARD.set=t=>{const M=new THREE.Matrix4();const put=(L,i,x,z)=>{M.makeTranslation(x,0,z);L.forEach(m=>m.setMatrixAt(i,M));};for(let i=0;i<64;i++){const tr=i%16,row=i>>4,x=(tr-7.5)*5,sp=13+((tr*5)%7)*1.2,z=-190+((row*76+tr*29+t*sp)%304);put(LOC,i,x,z);put(BRN,i,x,z-13.4);put(RED,i,x,z-33-4*Math.sin(tr));if(i<32)put(RED,64+i,x,z-57-5*Math.cos(tr*3));}for(const L of[RED,BRN,LOC])L.forEach(m=>m.instanceMatrix.needsUpdate=true);};}
const SHP=[0,1,2].map(()=>{const g=sheepB.done(scene,INK(.012));return g;});
// ===== light moods
const MOOD={day:{a:0x2f7fe0,b:0x8cc6f5,c:0xe8f5fb,sc:0xfff0c8,sd:[-.55,.55,.6],sun:0xfff0d0,si:2.7,h:1.55,hc:0xcfe6ff,hg:0x8f9a5a,fog:0xc6e2f2,tint:[1.02,1,.97],hill:[0x7fa9c8,0x86b496,0x84b568],cl:0xffffff},
 eve:{a:0x4a4a9a,b:0xf08a6a,c:0xffd27a,sc:0xffb050,sd:[-.35,.13,-.9],sun:0xffb066,si:3.0,h:1.15,hc:0xd9b8e8,hg:0xa86a4a,fog:0xf5b98a,tint:[1.06,.97,.9],hill:[0x9a7aa8,0xa8808a,0x9a8a5a],cl:0xffc9b0}};
function mood(n){const m=MOOD[n],u=skyM.uniforms;u.a.value.setHex(m.a);u.b.value.setHex(m.b);u.c.value.setHex(m.c);u.sc.value.setHex(m.sc);u.sd.value.set(...m.sd);sun.color.setHex(m.sun);sun.intensity=m.si;hemi.intensity=m.h;hemi.color.setHex(m.hc);hemi.groundColor.setHex(m.hg);scene.fog.color.setHex(m.fog);PU.tint.value.setRGB(...m.tint);hillM.forEach((q,i)=>q.color.setHex(m.hill[i]));CL.forEach(c=>c.material.color.setHex(m.cl));}
let SUND=[-26,36,24];
// ===== camera
let SHK=0;function CAM(p,l,fov=46,o={}){camera.fov=fov;camera.up.set(o.roll||0,1,0);camera.position.set(...p);camera.lookAt(...l);const d=o.foc||Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.F.value=d;PU.K.value=o.blur??17;camera.updateProjectionMatrix();}
const mixA=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u)),rock=t=>.012*Math.sin(t*17)+.01*Math.sin(t*29);
// guard on the veranda of a coach at zs
function guard(t,zs,beats,o={}){const PG=P[GRD],gx=o.x??0,gz=zs+(o.z??3.75);pput(PG,gx,gz,{y:1.34+rock(t)*.6,s:1.2});prun(PG,t,beats,{talk:o.talk});const lv=SC.lever;
  lv.position.x=o.lever?-.15:-.8;lv.position.z=o.lever?4.4:4.25;if(o.lever){PG.g.updateMatrixWorld(true);const h=phand(PG,'R'),v=h.clone().sub(new THREE.Vector3(0,0,0)),b=new THREE.Vector3(lv.position.x,lv.position.y,zs+lv.position.z);v.x+=.1;const d=v.sub(b);lv.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());lv.scale.set(1,d.length(),1);lv.children.forEach(c=>{});}
  else{lv.rotation.set(o.thrown?-.7:.15,0,0);lv.scale.set(1,.95,1);}}
SC.lever.position.set(-.5,1.34,4.3);SC.col.position.set(.45,1.34,4.3);SC.bw.position.set(.45,2.1,4.3);
const hookDrop=f=>{SC.hook.rotation.x=f*1.35;};
const crowd=(t,list,y=1.1)=>list.forEach(([e,x,z,o])=>pidle(EX[e],t,x,z,{y,ph:e*1.3,...(o||{})}));
renderer.localClippingEnabled=true;const CLIP=[new THREE.Plane(new THREE.Vector3(0,1,0),-2.6)];const drv=(p,T,z,x,side,t,beats)=>{pput(p,x+side*1.3,z-2.75,{y:2.0,s:1.1});p.sh.visible=false;p.pl.material.clippingPlanes=CLIP;prun(p,t,beats,{});};
{
// ===== WHAT IF YOU COULD HEAR EVERYONE'S THOUGHTS? part 1 (Dec 17, remake). Train engine (work/slip + puppets).
// Star prop: a glossy red country bus you can see into. World: tree-lined lane, the station (platform = inside, forecourt = outside),
// a bank across the street. Thought bubbles are DOM .bub cards (the Mac recorder draws them). Sunset for the last act.
const ui=document.getElementById('ui');
const ss=x=>{x=cl(x);return x*x*(3-2*x);};
// ----- cast
const YOU=pup({coat:'#d8322a',hood:1,strings:1,kangaroo:1,hairS:'spiky',hair:'#2a1a12',glove:'#ffffff',boot:'#f2f2f2',stitch:1});
const GRUMP=pup({...OUTFIT.forger,coat:'#7a6a4a',tie:'#3a5a2a',hair:'#e9e5dc',must:'#e9e5dc',glasses:1,browAlways:1});
const BAR=pup({...OUTFIT.baker,coat:'#2f8f6a',stripes:undefined,apron:'#6b3a22',cap:'ball',capC:'#2f8f6a',must:undefined});
const FRD=pup({...OUTFIT.hoodie,coat:'#2fa65a',hairS:'short',hair:'#1a1210',boot:'#ffd23a'});
const TEA=pup({...OUTFIT.businesswoman,coat:'#8a3a5a',glasses:1});
const STR=pup({...OUTFIT.forger,coat:'#17171d',shirt:'#f4efe4',tie:'#c1121f',pocketSq:'#c1121f',buttons:'#0c0c10',hairS:'side',hair:'#0e0e12',glasses:0,glove:'#0e0e12',boot:'#0e0e12'});
const PAS=[pup(OUTFIT.oldwoman),pup(OUTFIT.farmer),pup(OUTFIT.nurse)];
const ALLP=[YOU,GRUMP,BAR,FRD,TEA,STR,...PAS];
const PS=new Map();const PP=(p,t,x,z,beats,o={})=>{const s=o.s||1.1;pput(p,x,z,{y:o.y||0,s,flip:o.flip,yaw:o.yaw});PS.set(p,s);prun(p,t,beats,{});};
const top=(p,dy=.12)=>[p.g.position.x,p.g.position.y+p.HT*(PS.get(p)||1.1)*.93+dy,p.g.position.z];
const HC=(y,s=1.1)=>y+1.9*s*.655;   // head centre height of a standing puppet
const PY=1.1,GY=.07;              // platform top, forecourt top
const LX=-18.5;                   // street centre line
// ----- clear instanced scenery off the street and the bank plot (every tile)
for(const T of TILES)for(const par of[T.g,T.L])par.children.forEach(m=>{if(!m.isInstancedMesh)return;const M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();let ch=0;
  for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);M.decompose(p,q,s);if((p.x>-21.6&&p.x<-15.6)||(p.x>-31&&p.x<-21.5&&p.z>10&&p.z<38)){M.compose(p,q,new THREE.Vector3(1e-4,1e-4,1e-4));m.setMatrixAt(i,M);ch=1;}}if(ch){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();}});
// ----- the street
{const tc=ctex(256,256,(x,w,h)=>{x.fillStyle='#4b4e56';x.fillRect(0,0,w,h);for(let i=0;i<1800;i++){x.fillStyle=`rgba(${rnd()<.5?18:160},${rnd()<.5?18:160},${rnd()<.5?22:170},.16)`;x.fillRect(rnd()*w,rnd()*h,2,2);}x.fillStyle='#f6f0dc';x.fillRect(w/2-4,0,8,h*.55);x.fillStyle='#e9dfc6';x.fillRect(0,0,9,h);x.fillRect(w-9,0,9,h);});
 const m=add(scene,new THREE.PlaneGeometry(5,1600),LM(0xffffff,{map:rep(tc,1,260)}),[LX,.085,560]);m.rotation.x=-PI/2;m.receiveShadow=true;}
// ----- station 0: move its back trees across the street, add a west front (plinth, steps, door, awning, windows), a pavement
const ST0=STNS[0].g;ST0.children.forEach(m=>{if(m.isMesh&&m.material&&m.material.map===TX.leaf){m.position.x-=13.5;if(m.position.z>13&&m.position.z<37)m.visible=false;}});
{const b=new Bld(),bw=LM(0xffffff,{map:rep(TX.brick,3,1)}),wh=LM(0xfff8e6),gr=LM(0x1f6b45),st=MAT.stone,fl=new Bld();
 b.box(5,.92,20,LM(0xffffff,{map:rep(TX.brick,3,.3)}),[-10,.46,40]);for(let i=0;i<4;i++)b.box(.38,.25,3.2-i*.2,st,[-12.7-i*.38,.82-i*.25+.0,40]);
 b.box(.14,2.5,1.7,gr,[-12.56,2.25,40]);b.box(.16,2.7,.16,wh,[-12.57,2.3,39.1]);b.box(.16,2.7,.16,wh,[-12.57,2.3,40.9]);b.box(.16,.16,2,wh,[-12.57,3.62,40]);b.sph(.07,C.brass,[-12.66,2.2,40.6]);
 b.box(1.5,.1,3,gr,[-13.2,3.95,40],[0,0,.22]);for(let i=0;i<12;i++)b.a(new THREE.ConeGeometry(.16,.3,4),i%2?wh:gr,[-13.92,3.66,38.62+i*.25],[PI,PI/4,0],[1,1,.7]);
 for(const z of[33.5,46.5]){b.a(new THREE.PlaneGeometry(1.7,1.7),MAT.win,[-12.53,3.0,z],[0,-PI/2,0]);b.box(.3,.35,1.8,LM(0x8a4a2a),[-12.66,1.95,z]);for(let q=0;q<9;q++)fl.sph(.13,[LM1.r,LM1.y,LM1.p][q%3],[-12.7,2.22+R(0,.12),z-.75+q*.19]);}
 for(const z of[36.6,43.4]){b.cyl(.05,.07,2.6,GL(0x1f6b45,.4),[-13.0,2.3,z]);b.box(.4,.5,.4,C.lamp2,[-13.0,3.8,z]);b.a(new THREE.ConeGeometry(.36,.3,4),gr,[-13.0,4.2,z],[0,PI/4,0]);}
 b.box(2.3,.14,56,st,[-22.2,.07,40]);b.done(ST0,INK1);fl.done(ST0,null);}
// ----- the bus: hollow, open windows, seats, chrome, lettering (local +z = forward)
const BUS=G(scene);{const b=new Bld(),red=GL(0xc8282e,.24,.1),crm=GL(0xf6e9c8,.3,.05),chr=GL(0xe8ecf0,.15,.9),blk=C.black,fl=GL(0x4a4d55,.6,.1),seat=GL(0x2f6fb0,.4,.05),inn=GL(0xefe3c4,.5,.05);
 for(const s of[-1,1]){b.box(.08,1.3,9.2,red,[s*1.21,1.05,0]);b.box(.05,.72,9.0,inn,[s*1.15,1.36,0]);b.box(.05,.07,9.24,chr,[s*1.26,1.72,0]);b.box(.05,.06,9.24,chr,[s*1.26,.6,0]);b.box(.05,.3,9.24,crm,[s*1.26,1.2,0]);
  for(let i=0;i<9;i++)b.box(.1,1.28,.12,crm,[s*1.2,2.34,Math.min(4.5,-4.5+i*1.15)]);}
 b.box(2.5,1.3,.08,red,[0,1.05,4.56]);b.box(2.5,1.3,.08,red,[0,1.05,-4.56]);b.box(2.5,1.28,.08,crm,[0,2.34,-4.56]);b.box(2.34,.1,9.1,fl,[0,.95,0]);b.box(2.5,.2,9.2,red,[0,.5,0]);
 b.box(2.56,.22,9.3,crm,[0,3.08,0]);b.box(2.3,.14,8.9,crm,[0,3.25,0]);b.box(2.3,.5,.1,blk,[0,1.35,4.45]);b.cyl(.2,.2,.05,blk,[-.55,1.75,4.2],[1.1,0,0],16);
 for(const z of[1.85,.7,-.45,-1.6,-2.75])for(const s of[-1,1]){b.box(.98,.14,.5,seat,[s*.6,1.5,z]);b.box(.98,.62,.1,seat,[s*.6,1.86,z-.3]);b.box(.98,.06,.12,chr,[s*.6,2.19,z-.3]);}
 b.box(1.0,.14,.5,seat,[-.6,1.5,3.6]);b.box(1.0,.62,.1,seat,[-.6,1.86,3.3]);
 b.box(2.66,.24,.24,chr,[0,.5,4.68]);b.box(2.66,.24,.24,chr,[0,.5,-4.68]);b.box(1.1,.56,.06,blk,[0,1.05,4.62]);for(let i=0;i<4;i++)b.box(1.0,.045,.07,chr,[0,.86+i*.13,4.64]);
 for(const s of[-1,1]){b.cyl(.22,.22,.08,chr,[s*.88,1.1,4.62],[PI/2,0,0],20);b.cyl(.17,.17,.1,C.lamp,[s*.88,1.1,4.64],[PI/2,0,0],20);b.box(.24,.16,.06,GL(0xd01818,.3),[s*.92,1.0,-4.62]);b.cyl(.03,.03,.5,chr,[s*1.36,2.0,4.3],[0,0,s*.6]);b.box(.05,.34,.22,chr,[s*1.52,2.25,4.3]);}
 b.box(1.7,.36,.08,blk,[0,3.1,4.62]);b.done(BUS,INK1);
 const sg=ctex(512,96,(x,w,h)=>{x.fillStyle='#16181c';x.fillRect(0,0,w,h);x.fillStyle='#ffd24a';x.font='900 64px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('7  TOWN',w/2,h/2+3);});const sm=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.3),new THREE.MeshBasicMaterial({map:sg}));sm.position.set(0,3.1,4.67);BUS.add(sm);
 const nm=ctex(512,96,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#f2c84b';x.font='italic 900 60px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('Valley Lines',w/2,h/2);});for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.6),new THREE.MeshBasicMaterial({map:nm,transparent:true}));p.position.set(s*1.262,.92,-.4);p.rotation.y=s*PI/2;BUS.add(p);}
 BUS.W=[];for(const s of[-1,1])for(const z of[3.0,-3.0]){const w=G(BUS,[s*1.1,.56,z]);const wb=new Bld();wb.cyl(.56,.56,.36,blk,[0,0,0],[0,0,PI/2],22);wb.cyl(.33,.33,.38,chr,[0,0,0],[0,0,PI/2],18);for(let i=0;i<5;i++)wb.box(.39,.07,.52,C.iron,[0,0,0],[i*PI/5,0,0]);wb.done(w,INK1);BUS.W.push(w);}}
function bus(z){BUS.visible=true;BUS.position.set(LX,0,z);BUS.W.forEach(w=>w.rotation.x=z/.56);}
const bz=t=>300+14*t;
const BL=(z,x,y,zz)=>[LX+x,y,z+zz];
// people on the bus (hero at the east window, the grump beside him)
function riders(t,z,o={}){
  if(!o.noHero)PP(GRUMP,t,LX+.22,z+1.85,o.g||[[0,'cross',{sit:1,eyes:'open',brow:'angry',smile:-.4}]],{y:1,s:.95});
  if(!o.noHero)PP(YOU,t,LX+.86,z+1.87,o.y||[[0,'down',{sit:1,eyes:'happy',smile:.6}]],{y:1,s:.95});
  PP(PAS[0],t,LX-.86,z+.7,[[0,'down',{sit:1,eyes:'closed',smile:.2}]],{y:1,s:.95});PP(PAS[1],t,LX-.86,z-1.6,[[0,'down',{sit:1,eyes:'open',smile:0}]],{y:1,s:.95});PP(PAS[2],t,LX+.86,z-.45,[[0,'down',{sit:1,eyes:'smug',smile:.3}]],{y:1,s:.95});
  if(o.driver)PP(P.driver,t,LX-.55,z+3.62,[[0,'hold',{sit:1,eyes:'open',smile:.3}]],{y:1,s:.95});}
// ----- coffee cart (platform), bank (across the street)
const CART=G(scene,[-5.6,PY,40.4]);{const b=new Bld(),gr=GL(0x2f8f6a,.3),wd=C.wood;b.box(1.5,1.0,2.0,gr,[0,.5,0]);b.box(1.6,.07,2.1,wd,[0,1.03,0]);for(const z of[-.95,.95])b.cyl(.04,.04,1.35,C.brass,[.68,1.7,z]);b.box(1.9,.1,2.4,GL(0xfff0cf,.4),[.1,2.42,0],[0,0,.08]);for(let i=0;i<10;i++)b.a(new THREE.ConeGeometry(.14,.26,4),i%2?LM(0xfff8e6):gr,[1.02,2.2,-1.08+i*.24],[PI,PI/4,0],[1,1,.7]);
 for(const z of[-.7,-.45])b.cyl(.1,.08,.24,GL(0xf6f3ec,.3),[.45,1.18,z]);b.box(.5,.45,.4,GL(0xc8ced6,.2,.8),[.35,1.3,.6]);b.cyl(.05,.05,.2,C.black,[.35,1.6,.6]);b.done(CART,INK1);
 const sg=ctex(512,128,(x,w,h)=>{x.fillStyle='#2f8f6a';x.fillRect(0,0,w,h);x.strokeStyle='#fff8ec';x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#fff8ec';x.font='900 76px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('COFFEE',w/2,h/2+4);});const m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.42),new THREE.MeshBasicMaterial({map:sg}));m.position.set(.76,.55,0);m.rotation.y=PI/2;CART.add(m);}
const BZ=24.6,BANK=G(scene,[-26.3,0,BZ]);BANK.rotation.y=PI;{const b=new Bld(),st=GL(0xf6f0e2,.4);b.box(5,4.4,9,GL(0xe9dcc0,.5,.05,{map:TX.stone}),[0,2.2,0]);for(let i=0;i<4;i++){b.cyl(.24,.24,3.3,st,[-2.75,1.95,-3.3+i*2.2],[0,0,0],16);b.box(.62,.16,.62,st,[-2.75,3.66,-3.3+i*2.2]);b.box(.62,.2,.62,st,[-2.75,.3,-3.3+i*2.2]);}b.box(.7,.7,9.5,st,[-2.7,4.1,0]);
 const sh=new THREE.Shape([new THREE.Vector2(-4.9,0),new THREE.Vector2(0,1.5),new THREE.Vector2(4.9,0)]);b.a(new THREE.ExtrudeGeometry(sh,{depth:.7,bevelEnabled:false}).translate(0,0,-.35),st,[-2.7,4.45,0],[0,PI/2,0]);
 b.box(.1,2.3,1.7,GL(0xb9824c,.35),[-2.52,1.35,0]);b.box(.12,2.3,.06,GL(0x6b4423,.4),[-2.53,1.35,0]);b.sph(.07,C.brass,[-2.6,1.3,.5]);b.box(1.3,.2,10,MAT.stone,[-2.5,.1,0]);for(const z of[-2.3,2.3])b.a(new THREE.PlaneGeometry(1.2,1.5),MAT.win,[-2.53,2.1,z],[0,-PI/2,0]);b.done(BANK,INK1);
 const sg=ctex(512,128,(x,w,h)=>{x.fillStyle='#16233f';x.fillRect(0,0,w,h);x.strokeStyle='#f2c84b';x.lineWidth=8;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#f2c84b';x.font='900 90px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('BANK',w/2,h/2+5);});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(2.7,.66),new THREE.MeshBasicMaterial({map:sg}));m.position.set(-3.07,4.1,0);m.rotation.y=-PI/2;BANK.add(m);}
const HP=[-13.5,GY,BZ],SP=[-22.2,.14,BZ];   // you in the crowd; the stranger under the bank sign
// nosebleed (a red drip under the nose, placed in front of the face)
const BLOOD=G(scene);{const m=new THREE.MeshBasicMaterial({color:0xc1121f});add(BLOOD,new THREE.CapsuleGeometry(.013,.07,4,8),m,[0,-.035,0]);add(BLOOD,new THREE.SphereGeometry(.022,10,8),m,[0,-.085,0]);}
// ----- thought bubbles
const stl=document.createElement('style');stl.textContent=`.bub{position:absolute;font-family:Mont;font-weight:900;color:#15100c;background:#fff;border:7px solid #15100c;border-radius:56px;padding:22px 34px;white-space:nowrap;text-align:center;line-height:1.05;transform:translate(-50%,-100%);box-shadow:0 10px 0 rgba(0,0,0,.25)}
.bub i{position:absolute;background:#fff;border:6px solid #15100c;border-radius:50%}.bub i.a{width:30px;height:30px;left:46%;bottom:-38px}.bub i.b{width:16px;height:16px;left:42%;bottom:-62px}
.bub.red{background:#e01e37;color:#fff}.bub.red i{background:#e01e37}.bub.hot{background:#ffe14a}.bub.hot i{background:#ffe14a}`;document.head.appendChild(stl);
const BUBS=[];function bub(txt,size=46,o={}){const e=document.createElement('div');e.className='bub'+(o.red?' red':'')+(o.hot?' hot':'');e.innerHTML=txt+'<i class="a"></i><i class="b"></i>';e.style.fontSize=size+'px';e.style.display='none';ui.appendChild(e);const B={e};BUBS.push(B);return B;}
function drawB(B,x,y,s,o){B.e.style.display='block';B.e.style.left=x+'px';B.e.style.top=y+'px';B.e.style.transform=`translate(-50%,-100%) scale(${Math.max(s,.001)*(o.sc||1)}) rotate(${o.rot||0}deg)`;B.e.style.filter=o.blur?`blur(${o.blur}px) grayscale(${o.gray||0})`:'none';B.e.style.opacity=o.op??1;}
const V3=new THREE.Vector3();
function showB(B,p,t,a,b,o={}){if(t<a||t>b)return;V3.set(p[0],p[1],p[2]).project(camera);if(V3.z>1)return;const s=pop(t,a,.25)*cl((b-t)/.15);if(s<=0)return;B.e.style.display='block';const w=B.e.offsetWidth*(o.sc||1);drawB(B,cl((V3.x+1)/2*1080,w/2+34,1046-w/2),cl((1-V3.y)/2*1920,(o.ymin||250),1380),s,o);}
function showS(B,x,y,t,a,b,o={}){if(t<a||t>b)return;const s=pop(t,a,.22)*cl((b-t)/.15);if(s>0)drawB(B,x,y,s,o);}
const B_SEAT=bub('Ugh, not this seat.',58),B_P=[bub('Is my oven on?',44),bub('I smell cows.',44),bub('Five more stops...',44)];
const B_BAR=bub('Who names a kid that?',52),B_FR=bub('Notice the shoes.<br>NOTICE THEM.',50),B_TEA=bub('...I forgot to grade those.',46);
const CT=['LUNCH?','Rent is due!','Did I lock up?','I need a nap','A spider?!','Call mom','Ugh, Mondays','Pizza tonight?'];
const CB=CT.map((s,i)=>bub(s,i===5?52:48,{hot:i===5}));
const CSLOT=[[290,390],[790,450],[300,560],[800,620],[280,730],[790,790],[300,900],[810,960]];
const CT2=['Late!','Ugh.','Taxes...','Ow.','Hm?','Bills!'],CB2=CT2.map(s=>bub(s,34));
const CSLOT2=[[545,300],[150,1090],[930,1130],[170,1260],[915,1300],[545,505]];
const B_SHEEP=bub('Grass. Grass. GRASS.',52),B_V1=bub('The bank vault...',52),B_V2=bub('Code: 4-7-1-9',58),B_V2b=bub('And a time...',52),B_V3=bub('Tonight. Midnight.',58),B_V4=bub('I know you<br>can hear me.',76,{red:1}),B_V5=bub("You're not the first<br>one I've found.",58,{red:1});
// ----- camera helper: a level camera d metres from P at angle ang (0 = +z side, PI/2 = +x side); P lands at height fraction frac of the frame
function camAt(Pt,d,ang,fov,frac,o={}){const H=2*d*Math.tan(fov*PI/360),ay=Pt[1]+(frac-.5)*H;CAM([Pt[0]+Math.sin(ang)*d+(o.dx||0),ay+(o.dy||0),Pt[2]+Math.cos(ang)*d],[Pt[0]+(o.lx||0),ay,Pt[2]+(o.lz||0)],fov,{blur:o.blur??14,foc:o.foc||d});}
// forecourt crowd (extras are EX from the shared cast)
const CROWD=[[0,-15.3,23.0],[1,-15.7,26.4],[6,-15.9,21.0],[7,-16.0,28.4],[2,-15.6,19.2],[3,-15.4,30.2]];
const crowdF=t=>crowd(t,CROWD,GY);
let EVE=0,TINT=null;
// ----- shots
const SHOTS=[
// 1 "It's a normal Tuesday." the bus charges down the lane, right past the lens
[0,(t,d,u)=>{const z=bz(t),cz=bz(1.02);bus(z);riders(t,z,{driver:1});dust(t,LX,.1,z-5,{w:2.4,d:1.4,vz:4,s:1.1,op:.4,up:.6});CAM([LX+2.25,.62,cz+4.6],[LX+.3,lerp(1.9,1.3,ss(u)),z+2],lerp(52,58,u),{blur:9,foc:Math.max(2.5,Math.abs(cz+4.6-z-2))});SHK=cl(1-Math.abs(t-1.0)/.5)*.03;}],
// 2 "You sit down on the bus, and the man next to you says, 'Ugh, not this seat.'"
[1.72,(t,d,u)=>{const z=bz(t);bus(z);riders(t,z,{y:[[1.5,'wave',{eyes:'happy',smile:.8,mouthS:'D',mouth:.5}],[2.25,'down',{sit:1,eyes:'happy',smile:.7}],[3.6,'down',{sit:1,eyes:'happy',smile:.7,look:[-.5,0]}]],g:[[1.5,'cross',{sit:1,eyes:'open',brow:'angry',smile:-.3,look:[.5,0]}],[3.9,'cross',{sit:1,eyes:'angry',brow:'angry',smile:-.8,look:[.6,0]}]]});
  showB(B_SEAT,[LX+.22,2.9,z+1.85],t,4.83,6.43,{ymin:330});const a=ss(u);CAM(BL(z,lerp(.75,.56,a),lerp(2.45,2.4,a),lerp(4.4,4.05,a)),BL(z,.54,2.08,1.85),lerp(50,44,a),{blur:13,foc:lerp(2.55,2.2,a)});}],
// 3 "But his mouth never moved. Nobody is talking." close on the grump, then swing down the bus
[6.43,(t,d,u)=>{const z=bz(t);bus(z);riders(t,z,{y:[[6,'down',{sit:1,eyes:'wide',mouthS:'O',mouth:.5,look:[-.6,0]}]],g:[[6,'cross',{sit:1,eyes:'angry',brow:'angry',smile:-.8,mouth:0}]]});
  const w=ss((t-8.3)/.9);showS(B_SEAT,540,420,t,6.0,8.2);
  showS(B_P[0],330,520,t,8.75,9.95);showS(B_P[1],730,680,t,9.0,9.95);showS(B_P[2],430,860,t,9.25,9.95,{sc:.92});
  const p=pop(t,6.5,.3);CAM(BL(z,lerp(lerp(.45,.3,p),1.0,w),lerp(2.3,2.45,w),lerp(lerp(3.9,3.5,p),4.2,w)),BL(z,lerp(.24,-.5,w),lerp(2.0,2.05,w),lerp(1.85,-.6,w)),lerp(lerp(42,36,p),50,w),{blur:13,foc:lerp(1.7,4,w)});}],
// 4 "You're hearing their thoughts. At first, it's hilarious." outside, tracking beside your window
[9.95,(t,d,u)=>{const z=bz(t);bus(z);riders(t,z,{driver:1,y:[[9,'down',{sit:1,eyes:'wide',mouthS:'O',mouth:.4}],[11.6,'laugh',{sit:1}]]});dust(t,LX,.1,z-5,{w:2.4,d:1.4,vz:4,s:1.1,op:.4,up:.6});
  showS(B_P[0],320,420,t,10.1,11.8);showS(B_P[1],700,330,t,10.35,11.8);showS(B_P[2],560,560,t,10.6,11.8,{sc:.92});
  const p=pop(t,11.87,.35),a=ss(cl((t-9.95)/1.9));CAM(BL(z,lerp(lerp(4.8,4.3,a),3.6,p),lerp(lerp(1.9,2.05,a),2.25,p),1.87+lerp(lerp(1.5,1.1,a),.25,p)),BL(z,.86,lerp(2.6,2.0,p),lerp(1.75,1.87,p)),lerp(44,30,p),{blur:11,foc:lerp(4.2,2.8,p)});SHK=.006;}],
// 5 "The barista thinks your name is weird."
[14.03,(t,d,u)=>{CART.visible=true;PP(BAR,t,-6.45,40.4,[[13,'hips',{eyes:'happy',smile:.8}],[14.7,'cross',{eyes:'smug',smirk:1,brows:.5,look:[.4,.3]}]],{y:PY,s:1.1});showB(B_BAR,top(BAR),t,14.5,16.19);
  const a=ss(u);camAt([-6.2,HC(PY),40.4],lerp(3.8,3.3,a),PI/2-.06,40,.52,{blur:14});}],
// 6 "Your best friend is praying you notice his new shoes."
[16.19,(t,d,u)=>{const fx=-4.9,fz=30;PP(FRD,t,fx,fz,[[15,'present',{eyes:'happy',smile:1,mouthS:'D',mouth:.4}],[17.3,'hips',{eyes:'star',smile:1}]],{y:PY,s:1.1});const f=ss((t-17.55)/.9);
  if(f<.5)showB(B_FR,top(FRD),t,16.6,19.32,{ymin:420});else showS(B_FR,540,560,t,16.6,19.32);
  CAM([fx+lerp(2.9,1.9,f),lerp(HC(PY)+.05,PY+.5,f),fz+.4],[fx,lerp(HC(PY)+.15,PY+.3,f),fz],lerp(44,26,f),{blur:14,foc:lerp(2.9,2.0,f)});}],
// 7 "Your teacher forgot to grade your test."
[19.32,(t,d,u)=>{PP(TEA,t,-4.9,45,[[18,'hold',{prop:'clipboard',eyes:'smug',smile:.5}],[20.0,'hold',{prop:'clipboard',eyes:'wide',mouthS:'wavy',sweat:1,look:[.5,.2]}]],{y:PY,s:1.1});showB(B_TEA,top(TEA),t,19.75,21.83);
  const a=ss(u);camAt([-4.9,HC(PY),45],lerp(3.3,2.8,a),PI/2+.28,42,.5,{blur:14});}],
// 8 "Then you step outside." out of the station door, down the steps, into the forecourt
[21.83,(t,d,u)=>{const w=ss((t-21.9)/1.7),x=lerp(-12.75,-15.2,w),y=x>-12.9?PY:x>-14.2?lerp(PY,GY,(-12.9-x)/1.3):GY;
  PP(YOU,t,x,40,[[21,'down',{walk:1,dir:0,eyes:'happy',smile:.6}],[23.5,'down',{eyes:'open',smile:.2}]],{y,s:1.1});pidle(EX[3],t,-16.2,38.1,{y:GY,ph:1});pidle(EX[1],t,-16.4,42.1,{y:GY,ph:2});
  const a=ss(u);CAM([lerp(-20.4,-19.8,a),lerp(1.4,1.5,a),40.5],[lerp(-13,-14.6,a),lerp(2.6,1.9,a),40],46,{blur:11,foc:lerp(7,4.6,a)});}],
// 9 "A thousand thoughts hit at once. It's like a stadium screaming inside your skull."
[23.88,(t,d,u)=>{crowdF(t);PP(STR,t,SP[0],SP[2]+1.6,[[0,'down',{eyes:'smug'}]],{y:SP[1],s:1.1});
  PP(YOU,t,HP[0],HP[2],[[23,'down',{eyes:'wide',mouthS:'O',mouth:.4,look:[0,-.5]}],[26.1,'face',{eyes:'wide',sweat:1,mouthS:'teeth',mouth:.6}],[27.9,'scared',{eyes:'closed',sweat:1,mouthS:'wavy'}]],{y:GY,s:1.1});
  CB.forEach((B,i)=>showS(B,...CSLOT[i],t,24.0+i*.2,29.29,{sc:1+(t>26.1?.07:.03)*Math.sin(t*9+i*2),rot:((i%4)-1.5)*2.2}));if(t>26.1)CB2.forEach((B,i)=>showS(B,...CSLOT2[i],t,26.2+i*.28,29.29,{sc:1+.1*Math.sin(t*11+i),rot:((i%3)-1)*5}));
  const a=ss(u);camAt([HP[0],HC(GY),HP[2]],lerp(5.6,4.9,a),PI/2+lerp(-.16,.14,a),lerp(50,46,a),.635,{blur:10});SHK=t>26.1?.008+.016*cl((t-26.1)/3):.003;}],
// 10 "Your nose starts to bleed."
[29.29,(t,d,u)=>{crowdF(t);PP(YOU,t,HP[0],HP[2],[[29,'face',{eyes:'wide',sweat:1,mouthS:'wavy',brow:'sad'}]],{y:GY,s:1.1});
  const g=ss((t-29.75)/.9);BLOOD.visible=t>29.7;BLOOD.position.set(HP[0]+.06,HC(GY)-.085,HP[2]);BLOOD.scale.set(1,.3+1.0*g,1);TINT=[1.18+.08*Math.sin(t*10),.86,.86];
  const p=pop(t,29.33,.3);camAt([HP[0],HC(GY),HP[2]],lerp(3.0,1.8,p),PI/2,lerp(40,34,p),.42,{blur:20});SHK=.014;}],
// 11 "But your brain has a trick, called the cocktail party effect."
[31.1,(t,d,u)=>{crowdF(t);PP(YOU,t,HP[0],HP[2],[[30,'chin',{eyes:'closed',brow:'angry',sweat:1}],[32.6,'think',{eyes:'open',brows:.6,smile:.2}]],{y:GY,s:1.1});
  CB.forEach((B,i)=>showS(B,...CSLOT[i],t,31.0,34.93,{sc:.97+.03*Math.sin(t*9+i*2),rot:((i%4)-1.5)*2.2}));
  const a=ss(u);camAt([HP[0],HC(GY),HP[2]],lerp(4.4,4.0,a),PI/2+.36,46,.635,{blur:11});}],
// 12 "In a loud room, it can lock onto one voice and turn the rest into fuzz." crane up over the crowd
[34.93,(t,d,u)=>{crowdF(t);PP(YOU,t,HP[0],HP[2],[[34,'think',{eyes:'closed',brow:'angry'}],[36.2,'point',{eyes:'open',smile:.5,look:[.3,-.6]}]],{y:GY,s:1.1});
  const f=ss((t-37.5)/1.1),h=ss((t-36.1)/.6);CB.forEach((B,i)=>{if(i===5)showS(B,lerp(790,560,h),lerp(790,640,h),t,34.9,39.6,{sc:1+.35*h});else showS(B,...CSLOT[i],t,34.9,39.6,{blur:f*8,gray:f,op:1-.6*f,sc:1-.22*f,rot:((i%4)-1.5)*2.2});});
  const a=ss(u);CAM([HP[0]+lerp(5.2,6.6,a),lerp(2.6,4.6,a),HP[2]+lerp(1.4,.6,a)],[HP[0],lerp(2.2,1.9,a),HP[2]],lerp(46,44,a),{blur:9,foc:lerp(5.4,7.4,a)});}],
// 13 "So you practice. Tune out the crowd."
[39.6,(t,d,u)=>{crowdF(t);PP(YOU,t,HP[0],HP[2],[[39,'think',{eyes:'closed',brow:'angry',smile:.1}]],{y:GY,s:1.1});const k=cl((42.2-t)/1.6);
  CB.forEach((B,i)=>{if(i!==5)showS(B,...CSLOT[i],t,39.0,42.3,{blur:8,gray:1,op:.4*k,sc:.78*(.4+.6*k),rot:((i%4)-1.5)*2.2});});
  const a=ss(u);camAt([HP[0],HC(GY),HP[2]],lerp(3.3,2.7,a),PI/2+.38,38,.45,{blur:15});}],
// 14 "Tune in one mind." a sheep
[42.39,(t,d,u)=>{const sx=-23.6,sz=17.2,sy=hgt(sx,sz);SHP[0].visible=true;SHP[0].position.set(sx,sy,sz);SHP[0].rotation.y=1.15+.08*Math.sin(t*3);SHP[0].scale.setScalar(1.3);showB(B_SHEEP,[sx+.55,sy+1.72,sz+.3],t,42.75,44.69);
  const a=ss(u);CAM([sx+lerp(3.6,3.0,a),sy+1.0,sz+lerp(1.7,1.4,a)],[sx+.2,sy+1.35,sz+.1],38,{blur:16,foc:3.4});}],
// 15 "That's when you hear him."
[44.69,(t,d,u)=>{crowdF(t);PP(YOU,t,HP[0],HP[2],[[44,'down',{eyes:'happy',smile:.8}],[45.2,'down',{eyes:'wide',smile:-.2,turn:-.7,look:[-.8,0],brows:.8}]],{y:GY,s:1.1});
  const a=ss(u);camAt([HP[0],HC(GY),HP[2]],lerp(2.7,2.3,a),PI/2-.3,36,.43,{blur:17});}],
// 16 "A man across the street, thinking about a bank vault."
[46.44,(t,d,u)=>{PP(STR,t,SP[0],SP[2],[[46,'chin',{eyes:'smug',look:[.5,.5],smile:.2}]],{y:SP[1],s:1.1});showB(B_V1,top(STR),t,47.98,49.64);
  const a=ss(u);CAM([-15.3,1.75,BZ+lerp(1.3,.9,a)],[SP[0],lerp(2.3,2.2,a),SP[2]],lerp(46,40,a),{blur:8,foc:6.9});}],
// 17 "A code. And a time. Tonight. Midnight."
[49.64,(t,d,u)=>{PP(STR,t,SP[0],SP[2],[[49,'chin',{eyes:'smug',look:[.5,.5],smile:.2}],[51.8,'cross',{eyes:'smug',smirk:1,smile:.4,look:[.4,.2]}]],{y:SP[1],s:1.1});
  showB(B_V2,top(STR),t,49.69,50.62);showB(B_V2b,top(STR),t,50.72,51.8);showB(B_V3,top(STR),t,51.87,53.98);
  const p=pop(t,51.87,.3),a=ss(u);CAM([-16.9,1.7,BZ-lerp(.9,.5,a)],[SP[0],lerp(1.72,1.56,p),SP[2]],lerp(lerp(24,22,a),15,p),{blur:10,foc:5.4});}],
// 18 "You freeze."
[53.98,(t,d,u)=>{PP(YOU,t,-15.6,BZ+.4,[[53,'down',{eyes:'wide',sweat:1,mouthS:'flat',brows:.8}]],{y:GY,s:1.1});const a=ss(u);camAt([-15.6,HC(GY),BZ+.4],lerp(2.2,2.0,a),PI/2+.2,34,.42,{blur:18});}],
// 19 "Then his eyes snap straight to yours." the bus roars between you; when it clears, he is staring at you
[55.19,(t,d,u)=>{const zb=BZ-14+(t-55.19)*22;bus(zb);riders(t,zb,{driver:1,noHero:1});const seen=t>56.0;
  PP(STR,t,SP[0],SP[2],seen?[[0,'down',{eyes:'open',brow:'angry',smile:-.1,look:[0,0]}]]:[[0,'cross',{eyes:'smug',smirk:1,look:[.4,.2]}]],{y:SP[1],s:1.1});
  const p=pop(t,56.16,.22);CAM([-15.4,1.75,BZ+.5],[SP[0],lerp(1.95,1.5,p),SP[2]],lerp(30,17,p),{blur:10,foc:6.8});SHK=t>55.5&&t<56.1?.02:t>56.16&&t<56.4?.015:0;}],
// 20 "And a new thought fills your head, loud and clear." (sunset from here)
[57.79,(t,d,u)=>{EVE=1;PP(YOU,t,-15.6,BZ+.4,[[57,'scared',{eyes:'wide',sweat:1,mouthS:'O',mouth:.4}],[59.5,'face',{eyes:'wide',sweat:1,mouthS:'wavy'}]],{y:GY,s:1.1});
  const a=ss(u);camAt([-15.6,HC(GY),BZ+.4],lerp(3.4,2.2,a),PI/2-.25,lerp(42,36,a),.43,{blur:17});SHK=.004+.008*u;TINT=[1.06+.1*u,.97-.1*u,.9-.1*u];}],
// 21 "I know you can hear me." his eyes
[61.3,(t,d,u)=>{EVE=1;PP(STR,t,SP[0],SP[2],[[0,'down',{eyes:'open',brow:'angry',smile:0,look:[0,0]}]],{y:SP[1],s:1.1});showS(B_V4,540,640,t,61.35,63.29);
  const a=ss(u);CAM([-16.2,HC(SP[1])+.1,BZ+.3],[SP[0],HC(SP[1])+lerp(.16,.14,a),SP[2]],lerp(13,11.5,a),{blur:14,foc:6});TINT=[1.16,.87,.8];SHK=.004;}],
// 22 "He smiles. 'You're not the first one I've found.'" low angle, the bank looming
[63.29,(t,d,u)=>{EVE=1;PP(STR,t,SP[0],SP[2],[[63,'down',{eyes:'open',brow:'angry',smile:0}],[63.38,'hips',{eyes:'smug',smirk:1,smile:.7}]],{y:SP[1],s:1.1});showS(B_V5,540,470,t,64.5,66.59);
  const a=ss(u);CAM([lerp(-19.0,-19.4,a),lerp(.8,.7,a),BZ+lerp(1.9,1.5,a)],[SP[0],lerp(2.0,2.1,a),SP[2]],lerp(52,50,a),{blur:12,foc:3.4});}],
// 23 "So what would you do? Run, or follow him? Comment and I'll make part 2." you in front, him across the street
[66.59,(t,d,u)=>{EVE=1;const a=ss(u),cx=lerp(-11.9,-11.5,a),cy=1.95,cz2=BZ-.2;
  PP(YOU,t,cx-4.2,cz2+.38,[[66,'scared',{eyes:'wide',sweat:1,look:[.7,0],mouthS:'wavy'}]],{y:GY,s:1.1});PP(STR,t,SP[0],SP[2]-.6,[[66,'hips',{eyes:'smug',smirk:1,smile:.7}],[68.6,'wave',{eyes:'smug',smirk:1,smile:.7}]],{y:SP[1],s:1.1});
  CAM([cx,cy,cz2],[SP[0],1.6,SP[2]+.3],lerp(33,31,a),{blur:7,foc:lerp(7,9,a)});}],
];
const FIN=71.7,CUTS=SHOTS.map(s=>s[0]).slice(1);
// ----- captions + labels
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?:"]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/thoughts|hilarious|thousand|bleed|cocktail|fuzz|vault|Midnight|hear|first|part/i;
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:81%;font-size:76px;-webkit-text-stroke:12px #15100c;';ui.appendChild(capEl);
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(t>=71.3)c=PHR[PHR.length-1];if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;
 capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('COCKTAIL PARTY EFFECT',50,11,54,32.66,34.9,1);label('RUN or FOLLOW?',50,31,72,68.16,69.85,1);label('PART 2?',50,31,100,69.89,71.7,1);
const HIDE=[BUS,CART,BLOOD,A.l,...A.c,SC,SY,SB,...B.c,B.l,YARD];
function update(t){
  let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0])i++;const a=SHOTS[i][0],b=i+1<SHOTS.length?SHOTS[i+1][0]:FIN;
  const run=()=>{for(const g of HIDE)g.visible=false;for(const p of[...ALLP,...Object.values(P)])p.g.visible=false;EX.forEach(e=>{e.g.visible=false;e.g.position.y=0;});SHP.forEach(g=>g.visible=false);for(const q of[STM[0],STM[1],DST,SPK])q.forEach(s=>s.visible=false);
    BUBS.forEach(B=>B.e.style.display='none');EVE=0;SHK=0;TINT=null;SHOTS[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();};
  run();run();   // second pass: bubbles and billboards use the final camera
  mood(EVE?'eve':'day');scene.fog.far=420;if(TINT)PU.tint.value.setRGB(...TINT);
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK;camera.position.y+=Math.cos(t*83)*SHK;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){if(j%3===2)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();world();STNS.forEach(s=>s.g.visible=Math.abs(s.n*TL+40-camera.position.z)<420);
  const d=new THREE.Vector3();camera.getWorldDirection(d);const tx=camera.position.x+d.x*8,tz=camera.position.z+d.z*8;const sd=EVE?[-26,13,-20]:[-24,34,22];const big=camera.position.y>9?60:24;const sc=sun.shadow.camera;if(sc.right!==big){sc.left=-big;sc.right=big;sc.top=big;sc.bottom=-big;sc.far=big>30?300:130;sc.updateProjectionMatrix();}sun.position.set(tx+sd[0],sd[1],tz+sd[2]);sun.target.position.set(tx,0,tz);
  caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*cl((o.b-t)/.12);o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
  const fd=document.getElementById('fade');if(fd)fd.style.opacity=0;
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[4.83,'pop'],[8.75,'pop'],[9.0,'pop'],[9.25,'pop'],[14.5,'pop'],[16.6,'pop'],[17.9,'sparkle'],[19.75,'pop'],...[24.0,24.2,24.4,24.6,24.8,25.0,25.2,25.4].map(x=>[x,'pop']),[29.33,'thud'],[36.1,'ding'],[37.6,'sparkle'],[42.75,'pop'],[47.98,'pop'],[49.69,'pop'],[51.87,'thud'],[55.6,'whoosh'],[56.16,'thud'],[61.35,'thud'],[64.5,'pop']];
window.PURE=1;window.FIN=FIN;
window.STAT=()=>renderer.info.render;window.ready=true;
}
