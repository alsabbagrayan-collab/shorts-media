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
const RT=new THREE.WebGLRenderTarget(W,H,{samples:+(QS.get('aa')??4),type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapNearestFilter,depthTexture:new THREE.DepthTexture(W,H,THREE.UnsignedIntType)});
const PU={tC:{value:RT.texture},tD:{value:RT.depthTexture},F:{value:6},K:{value:9},MX:{value:15},n:{value:.15},f:{value:900},whip:{value:new THREE.Vector2()},tint:{value:new THREE.Color(1,1,1)},zoom:{value:0},EI:{value:0},
  // look v2 (all tunable per shot): BLM bloom strength, BLT bloom threshold (linear luminance), BLN taps per ring (speed/quality), BLF bloom kept on in-focus pixels (faces stay crisp), GRN film grain, VIG vignette, WRM warm grade, EXP exposure, time (set PU.time.value=t every frame for moving grain)
  BLM:{value:.35},BLT:{value:.8},BLN:{value:4},BLF:{value:.15},GRN:{value:.035},VIG:{value:.14},WRM:{value:.07},EXP:{value:1.03},time:{value:0},
  // Dec 23: AO contact shading, VF ground mist strength, ACES amount; the rest is filled in by SURFtick
  AO:{value:.85},VF:{value:.5},ACE:{value:1},sW:{value:new THREE.Vector3(0,1,0)},sK:{value:new THREE.Color(1,1,1)},cR:{value:new THREE.Matrix3()},cY:{value:0},tH:{value:.4},fC:{value:new THREE.Color(1,1,1)}};
const pscene=new THREE.Scene(),pcam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
pscene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:PU,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
varying vec2 v;uniform sampler2D tC,tD;uniform float F,K,MX,n,f,zoom,EI,BLM,BLT,BLN,BLF,GRN,VIG,WRM,EXP,time;uniform vec2 whip;uniform vec3 tint;uniform float AO,VF,ACE,cY,tH;uniform vec3 sW,sK,fC;uniform mat3 cR;
vec3 ray(vec2 p){return vec3((p.x*2.-1.)*tH*.5625,(p.y*2.-1.)*tH,-1.);}
float D(vec2 p){float z=texture2D(tD,p).x*2.-1.;return 2.*n*f/(f+n-z*(f-n));}
float coc(float d){float e=abs(d-F)/d;e=max(0.,e-.10);return min(MX,e*K);}
vec3 brt(vec2 p,float lod){vec3 x=min(textureLod(tC,p,lod).rgb,vec3(1.6));float l=dot(x,vec3(.2,.7,.1));return x*smoothstep(BLT,BLT+.5,l);}
void main(){vec3 c=texture2D(tC,v).rgb;float d0=D(v),r=coc(d0);vec2 px=vec2(1./1080.,1./1920.);
 vec2 wv=whip+(v-.5)*zoom;float wl=length(wv);
 if(wl>.002){vec3 s=vec3(0.);for(int i=0;i<14;i++)s+=min(texture2D(tC,v+wv*(float(i)/13.-.5)).rgb,vec3(1.5));c=s/14.;}
 else if(r>.8){vec3 s=c;float w=1.;for(int i=1;i<=18;i++){float a=float(i)*2.39996,q=sqrt(float(i)/18.)*r;vec2 o=vec2(cos(a),sin(a))*q*px;float d=D(v+o),m=coc(d);float ww=(d>d0-.5||m>=q)?1.:0.;ww*=m>q*.6?1.:.15;vec3 x=min(texture2D(tC,v+o).rgb,vec3(1.6));s+=x*ww;w+=ww;}c=s/w;}
 if(EI>0.){vec2 q=px*2.;float g=max(max(abs(D(v+vec2(q.x,0.))-d0),abs(D(v-vec2(q.x,0.))-d0)),max(abs(D(v+vec2(0.,q.y))-d0),abs(D(v-vec2(0.,q.y))-d0)))/d0;
  float e=smoothstep(.035,.09,g)*EI*(1.-smoothstep(1.5,6.,r))*(1.-smoothstep(70.,260.,d0))*step(wl,.002);c=mix(c,vec3(.03,.022,.018),e);}
 // 4 ambient occlusion from depth: creases and contacts go darker; off where the lens is blurred or far
 if(AO>0.&&wl<.002&&d0<70.){vec3 P=ray(v)*d0,px1=ray(v+vec2(px.x*2.,0.))*D(v+vec2(px.x*2.,0.))-P,px2=P-ray(v-vec2(px.x*2.,0.))*D(v-vec2(px.x*2.,0.)),py1=ray(v+vec2(0.,px.y*2.))*D(v+vec2(0.,px.y*2.))-P,py2=P-ray(v-vec2(0.,px.y*2.))*D(v-vec2(0.,px.y*2.));vec3 N=normalize(cross(abs(px1.z)<abs(px2.z)?px1:px2,abs(py1.z)<abs(py2.z)?py1:py2));
  float rad=.42,rp=rad/(d0*tH*2.),oc=0.,ig=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;rp=min(rp,.09);
  for(int i=0;i<18;i++){float q=(float(i)+.5)/18.,a=float(i)*2.39996+ig;vec2 uv=v+vec2(cos(a)*1.7778,sin(a))*rp*sqrt(q);vec3 S=ray(uv)*D(uv)-P;float l=length(S);oc+=max(0.,dot(N,S)/(l+.001)-.12)*smoothstep(rad*1.6,rad*.3,l);}
  float ao=clamp(1.-oc/18.*2.6*AO,.35,1.);ao=mix(ao,1.,smoothstep(.8,5.,r));ao=mix(ao,1.,smoothstep(28.,70.,d0));c*=mix(vec3(ao),vec3(1.),vec3(.0,.02,.08)*(1.-ao));}
 // 10 ground mist: thicker low down and far away, lit by the sun behind it
 if(VF>0.){vec3 rv=cR*ray(v);float ln=length(rv),dd=min(d0,260.),y1=cY+rv.y*dd,H=2.6,a0=exp(-max(cY,0.)/H),a1=exp(-max(y1,0.)/H),dy=(y1-cY)/H;float den=abs(dy)<.01?a0:(a0-a1)/dy;float am=(1.-exp(-VF*.03*max(0.,den)*max(0.,dd*ln-5.)))*(1.-smoothstep(300.,700.,d0)*.6);float sc=pow(max(0.,dot(rv/ln,sW)),6.);c=mix(c,fC*.86+sK*sc*.22,clamp(am,0.,.32));}
 // bloom: soft wide glow from bright areas, read from the RT's mip chain (smooth, no ghost copies, cheap): centre + two golden-angle rings; held back on in-focus pixels
 if(BLM>0.){vec3 b0=brt(v,4.),b1=vec3(0.),b2=vec3(0.);
  for(int i=0;i<16;i++){if(float(i)>=BLN)break;float a=float(i)*2.39996+.37;b1+=brt(v+vec2(cos(a),sin(a))*(28.+14.*fract(float(i)*.618))*px,3.);}
  for(int i=0;i<16;i++){if(float(i)>=BLN)break;float a=float(i)*2.39996+1.57;b2+=brt(v+vec2(cos(a),sin(a))*(80.+40.*fract(float(i)*.618))*px,5.);}
  vec3 b=(b0*.3+b1/BLN*.4+b2/BLN*.3)*vec3(1.04,1.,.92);c+=BLM*b*(1.-.8*smoothstep(.45,1.1,dot(c,vec3(.2,.7,.1))))*mix(BLF,1.,smoothstep(.6,5.,r));}
 c*=EXP;
 // warm grade: golden highlights, cleaner blue shadows
 {float L=dot(c,vec3(.2,.7,.1));c*=1.+WRM*mix(vec3(-.45,0.,.7),vec3(1.,.15,-.7),smoothstep(.03,.4,L))*(1.-.9*smoothstep(.5,.95,L));}
 c*=tint;
 // 12 ACES filmic curve, exposure matched so mid tones and white paper stay put
 if(ACE>0.){vec3 a=max(c,0.)*.5;a=a*(2.51*a+.03)/(a*(2.43*a+.59)+.14)/.7;c=mix(c,a,ACE);}
 c=mix(c,vec3(1.)-.15*exp(-(c-.85)/.15),step(.85,c));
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
const mixA3=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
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
// true turning: with a facing angle (p._th body, p._hd head; radians, + = towards screen right, PI = back to us) clothes and face are painted flat, then wrapped
// round the body / head like a cylinder, limbs are placed in depth, and hats, ears and fur flaps go in front or behind.
let PWB=null;const pwb=i=>{PWB||(PWB=[]);if(!PWB[i]){const c=document.createElement('canvas');c.width=720;c.height=1200;PWB[i]=c.getContext('2d');}const q=PWB[i];q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,720,1200);q.setTransform(1,0,0,1,60,0);q.lineCap='round';q.lineJoin='round';return q;};
function pwrap(x,front,back,cx,r,rs,dl,y0,h){const n=Math.ceil(2*rs/3),w=2*rs/n;for(let i=0;i<n;i++){const s=-1+(i+.5)/n*2,f=Math.asin(s)-dl,c=Math.cos(f),src=c>0?front:back;if(!src)continue;const sx=60+cx+(c>0?1:-1)*r*Math.sin(f),sw=Math.max(.8,w*r/rs*Math.min(3,Math.abs(c)/Math.max(.2,Math.sqrt(1-s*s))));x.drawImage(src.canvas,sx-sw/2,y0,sw,h,cx-rs+i*w-.4,y0,w+.8,h);}}
function pdraw(P,p){const {W,H}=P;let x=P.x,o=P.o;const FC=p._th!=null,TH=FC?p._th:0,HH=FC?p._hd:0,cT=Math.cos(TH),sT=Math.sin(TH),cH=Math.cos(HH),sH=Math.sin(HH);x.clearRect(0,0,W,H);x.save();x.lineCap='round';x.lineJoin='round';
  const FOOT=34,OX=60;x.translate(OX,FOOT);const sq=p.sq||0;x.translate(300,1170);x.rotate(p.lean||0);x.scale(1+sq*.5,1-sq);x.translate(-300,-1170);
  const pin=k2=>{const q=p._pin&&p._pin[k2];if(!q)return null;let X=q[0]-OX-300,Y=q[1]-FOOT-1170;const a=-(p.lean||0),c=Math.cos(a),n=Math.sin(a);return[300+(X*c-Y*n)/(1+sq*.5),1170+(X*n+Y*c)/(1-sq),q[2]];};
  const gt=p._g,sit=cl(p.sit||0),dir=p.dir||0,UY=(p.crouch||0)+sit*26+(p.bob||0),tt=545,tb=900,coat=o.coat||'#777';
  const hs=o.headS||1,pw=FC?0:p.profile!=null?1:(p._pw||0),prof0=p.profile!=null?p.profile:(pw>0?p._pd:0),turn=FC?0:cl(p.turn??(prof0*.8*pw),-1,1);
  const torsoRef=()=>ptorso(x,tt,tb);
  const prof=FC?0:prof0;   // side-on: -1|1 (pw = how far turned, 0..1, so turning is never a snap)
  // ---- arm: IK (elbow down/out), kept clear of head + hat unless a deliberate touch (then only the hand touches)
  const hcy=555+UY-137*hs,hrx=136*hs,hry=136*.93*hs,hatT=({ushanka:95,beanie:115,fire:125,chef:240,police:80,captain:95,hard:115,mortar:200,headset:30,heathood:70,straw:95,pith:110,tricorn:105,baker:105,ball:85,beret:60}[o.cap]||(o.hairS==='spiky'?55:o.hairS==='wild'?125:o.hairS==='botched'?120:o.hairS==='slick'?70:22))*hs,hatW=({ushanka:1.3,fire:1.5,straw:1.62,pith:1.4,tricorn:1.5,captain:1.2,hard:1.24,mortar:1.35,heathood:1.3}[o.cap]||1);
  const inHeadV=(X,Y,m)=>{const up=Y<hcy,dx=(X-300)/(hrx*(up&&Y<hcy-50*hs?hatW:1)+m),dy=(Y-hcy)/((up?hry+hatT:hry)+m);return dx*dx+dy*dy;},inHead=(X,Y,m)=>inHeadV(X,Y,m)<1;
  const pen=(S,E,H,m,skip)=>{let q=9;for(let i=0;i<=12;i++){const u=i/12;q=Math.min(q,inHeadV(lerp(S[0],E[0],u),lerp(S[1],E[1],u),m));}const L=Math.hypot(H[0]-E[0],H[1]-E[1])||1,n=Math.max(0,1-skip/L);for(let i=0;i<=12;i++){const u=i/12*n;q=Math.min(q,inHeadV(lerp(E[0],H[0],u),lerp(E[1],H[1],u),m));}return q;};
  const hits=(S,E,H,m,skip)=>{for(let i=0;i<=12;i++){const u=i/12;if(inHead(lerp(S[0],E[0],u),lerp(S[1],E[1],u),m))return true;}const L=Math.hypot(H[0]-E[0],H[1]-E[1])||1,n=Math.max(0,1-skip/L);for(let i=0;i<=12;i++){const u=i/12*n;if(inHead(lerp(E[0],H[0],u),lerp(E[1],H[1],u),m))return true;}return false;};
  const solveArm=(S,T,s2,free)=>{const ak=p.armK||1,l1=130*ak,l2=125*ak;let r=ik(S,T,l1,l2,s2);if(free)return r;
    if(!p.touch){if(hits(S,r,[r[2],r[3]],20,0)){const a0=Math.atan2(T[1]-S[1],T[0]-S[0]),d0=Math.hypot(T[0]-S[0],T[1]-S[1]);let best=null;
        const out=-(S[0]<300?-1:1)*(Math.sign(Math.sin(a0))||1);   // always swing the hand outward, away from the head (no side flips)
        for(const sg of[out,-out])for(let k=1;k<=24&&!best;k++){const a=a0+sg*k*.06,T2=[S[0]+Math.cos(a)*d0,S[1]+Math.sin(a)*d0],r2=ik(S,T2,l1,l2,s2);if(!hits(S,r2,[r2[2],r2[3]],20,0)){best=r2;break;}}
        if(best)r=best;}}
    else{const q1=pen(S,r,[r[2],r[3]],8,46),wf=ez(cl((1.25-q1)/.35));if(wf>0){const r2=ik(S,T,l1,l2,-s2);if(pen(S,r2,[r2[2],r2[3]],8,46)>q1)r=[lerp(r[0],r2[0],wf),lerp(r[1],r2[1],wf),r[2],r[3]];}}   // touch: elbow swings to the other side as the arm nears the head (blended, never a flip)
    return r;};
  IKNK=cl(p._nk||0);
  const drawArm=(s2,key,S,dark)=>{const s20=s2;IKWN=p._wn?p._wn[key]:null;let T=[p[key][0],p[key][1]+UY];if(FC&&!(p.raw&&(p.raw===1||p.raw===key))){const dx=T[0]-300,ad=Math.abs(dx),out=dx*sT>0?cl((ad-170)/70):0,zh=lerp(72,18,cl((ad-90)/120))*(T[1]>860+UY?.25:1);T[0]=300+dx*lerp(cT,1,out)+zh*sT;s2=Math.abs(cT)>.45?s2*Math.sign(cT):-Math.sign(sT);}const PN=pin(key);if(PN){T=mixA3(T,PN,PN[2]);}
    if(!p.touch&&!PN){const cx=300,cy=hcy,rx=136*hs+44,ry=136*.93*hs+44,nx=(T[0]-cx)/rx,ny=(T[1]-cy)/ry,dd=Math.hypot(nx,ny);const wy=1-ez(cl((T[1]-(cy+ry*.55))/(ry*.45)));if(dd<1&&wy>0){const r2=lerp(dd,1,wy)/(dd||1);T=[cx+nx*r2*rx,cy+ny*r2*ry];}}   // hands never inside the head (pushed out smoothly, fading out below the chin)
    if(!p.touch&&!PN&&T[1]<S[1]){const dx=T[0]-S[0],dy=T[1]-S[1],dl=Math.hypot(dx,dy)||1,rch=.95*255*(p.armK||1),u=ez(cl((S[1]-T[1])/160));if(dl<rch)T=[lerp(T[0],S[0]+dx/dl*rch,u),lerp(T[1],S[1]+dy/dl*rch,u)];}   // raised arms reach out: long, gently bent
    const eh=p['e'+key.slice(1)];let[exx,eyy,hx2,hy2]=eh&&pw<.5?[eh[0],eh[1]+UY,T[0],T[1]]:solveArm(S,T,s2,!!PN);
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
    if(pr&&(!dark||FC))pprop(P,x,pr,hx2,hy2,ang,s2);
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
  const SHL=FC?[300-78*cT,585+4*sT]:[lerp(222,300+prof*6,pw),lerp(585,592,pw)],SHR=FC?[300+78*cT,585-4*sT]:[lerp(378,300-prof*4,pw),lerp(585,588,pw)];   // shoulders (profile: both near the middle)
  const farK=k2=>FC&&(cT<-.35||(k2==='hL'?-sT:sT)>.3),backKey=prof>0?'hL':'hR',armsList=[[-1,'hL',SHL],[1,'hR',SHR]];
  // ---- long hair behind everything
  const headT=()=>{x.translate(300,555+UY+(p.hdrop||0));x.rotate(p.tilt||0);x.scale(hs,hs);x.translate(-300,-555);};
  if(o.hairS==='long'){x.save();headT();const hx=300+turn*10,hy=418,R=136;x.beginPath();x.moveTo(hx-R-12,hy-10);x.bezierCurveTo(hx-R-30,hy+150,hx-R-6,hy+250,hx-R+30,hy+300);x.lineTo(hx+R-30,hy+300);x.bezierCurveTo(hx+R+6,hy+250,hx+R+30,hy+150,hx+R+12,hy-10);x.ellipse(hx,hy-10,R+12,R+10,0,0,PI,true);x.closePath();olf(x,o.hair,9);
    x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=4;for(const s of[-1,1])for(let i=0;i<3;i++){x.beginPath();x.moveTo(hx+s*(R-10-i*16),hy+40);x.quadraticCurveTo(hx+s*(R+8-i*14),hy+170,hx+s*(R-18-i*18),hy+290);x.stroke();}x.restore();}
  if(o.hood){x.save();x.translate(0,UY);blob(x,[[240,560,62],[360,560,62],[300,580,70]],dk(coat,.85),10);x.restore();}
  // ---- legs (stick + knee) and boots
  const legs=()=>{for(const s of[-1,1]){const hipX=300+s*(FC?28*Math.max(.35,Math.abs(cT)):lerp(28,10,pw)),hipY=888+UY;let ax=300+s*(FC?38*Math.max(.42,Math.abs(cT)):38),ay=1112-(FC?s*5*Math.sign(cT||1)*Math.abs(sT)*Math.sign(sT):0),kd=FC&&Math.abs(sT)>.3?Math.sign(sT):s,tilt=0,f=FC?cl(sT*1.15+s*.35*cT,-1,1):s*.35,lift=0;
    if(gt){const ph=gt.ph+(s>0?PI:0),fw=Math.sin(ph);lift=Math.max(0,Math.cos(ph))*gt.lift;ax+=gt.d?gt.d*fw*gt.sw:s*6*fw*(gt.w??1);ay-=lift;if(FC){ax+=sT*fw*(gt.sw2||0);tilt=sT*(-lift*.006+fw*.08);}else if(gt.d){kd=gt.d;f=gt.d;tilt=gt.d*(-lift*.006+fw*.08);}else{kd=s;tilt=s*lift*.004;}}
    let [kx,ky,fx,fy]=lik([hipX,hipY],[ax,ay],113,kd);
    {const F=p._ft&&p._ft[s],N=pin(s<0?'fL':'fR');if(F||N){if(F){ax+=F[0];ay+=F[1];tilt=F[2];}if(N){ax=lerp(ax,N[0],N[2]);ay=lerp(ay,N[1]-46,N[2]);}[kx,ky,fx,fy]=lik([hipX,hipY],[ax,ay],116,kd);}}
    if(sit>0){const skx=dir?hipX+dir*96:hipX+s*34,sky=dir?hipY+24:hipY+44,sax=dir?skx+dir*10:hipX+s*42;kx=lerp(kx,skx,sit);ky=lerp(ky,sky,sit);fx=lerp(fx,sax,sit);fy=lerp(fy,1112,sit);if(dir)f=dir;}
    x.lineWidth=K(13);x.strokeStyle=PINK;x.beginPath();x.moveTo(hipX,hipY);x.lineTo(kx,ky);x.lineTo(fx,fy);x.stroke();
    const cs=1-cl(lift/70)*.5-(P._jh||0)*1.4;if(cs>.15){x.fillStyle=`rgba(20,12,10,${.42*cs})`;x.beginPath();x.ellipse(fx+f*10,1158+(P._jh||0)*0,40*cs+6,9*cs+2,0,0,2*PI);x.fill();}
    boot(x,fx,fy,f,o.boot||'#5a3a22',tilt,o.sole);}};
  if(!(sit>.5))legs();
  // ---- torso + clothes (upper body moves with UY)
  if(FC)for(const a of armsList)if(farK(a[1]))drawArm(a[0],a[1],[a[2][0],a[2][1]+UY],.6);
  if(prof&&pw>=.5){const bk=armsList.find(a=>a[1]===backKey);drawArm(bk[0],bk[1],[bk[2][0],bk[2][1]+UY],pw);}   // far arm: darker, behind the body
  x.save();x.translate(0,UY);if(pw>0){x.translate(300,0);x.scale(1-.16*pw,1);x.translate(-300,0);}
  const kT=Math.hypot(112*cT,80*sT)/112,X0=x,O0=o,TB=[];for(let side=0;side<(FC?2:1);side++){if(FC){x=pwb(side);TB[side]=x;o={...O0,shade:false};if(side)for(const k2 of['zip','buttons','chestPockets','pocketSq','badge','nameBar','tie','lapel','shirt','blouse','pens','tag','flaps','kangaroo','strings','dbl','stetho','panel','flagPatch','wings','bowtie','rosette','apron','stains','kerchief','webbing'])o[k2]=0;if(side&&o.collar)o.collar='mandarin',o.coat=o.collarC||coat;}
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
  if(o.scarf){const c=o.scarf,rib=(x0,y0,w,h,n,vert)=>{x.strokeStyle=dk(c,.72);x.lineWidth=3.2;x.lineCap='round';for(let i=0;i<n;i++)for(let q=0;q<(vert?h/9:w/9);q++){const X=vert?x0+(i+.5)*w/n:x0+q*9,Y=vert?y0+q*9:y0+(i+.5)*h/n;x.beginPath();if(vert){x.moveTo(X-5,Y);x.lineTo(X,Y+6);x.lineTo(X+5,Y);}else{x.moveTo(X,Y-5);x.lineTo(X+6,Y);x.lineTo(X,Y+5);}x.stroke();}};
    x.save();x.translate(332,tt+44);x.rotate(-.1);x.strokeStyle=PINK;x.lineWidth=5;if(!(FC&&x===TB[1]))for(let i=0;i<6;i++){x.beginPath();x.moveTo(-19+i*8,118);x.lineTo(-20+i*8.4,138);x.stroke();}if(FC&&x===TB[1]){x.restore();}else{rr(x,-24,0,48,122,12);olf(x,c,6);x.save();rr(x,-24,0,48,122,12);x.clip();x.fillStyle=o.scarf2||'#fff';for(const y of[24,60,96])x.fillRect(-26,y,52,15);rib(-24,0,48,122,3,1);x.restore();x.restore();}
    rr(x,232,tt+2,136,46,23);olf(x,c,7);x.save();rr(x,232,tt+2,136,46,23);x.clip();x.fillStyle=o.scarf2||'#fff';for(const X of[262,304,346])x.fillRect(X-7,tt,14,50);rib(232,tt+2,140,46,3,0);x.restore();}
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
  x.restore();if(!FC){torsoRef();x.lineWidth=K(12);x.strokeStyle=PINK;x.stroke();}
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
  if(FC&&side){x.strokeStyle='rgba(20,8,10,.5)';x.lineWidth=5;x.beginPath();x.moveTo(190,tt+92);x.quadraticCurveTo(300,tt+122,410,tt+92);x.moveTo(300,tt+108);x.lineTo(300,tb-74);x.moveTo(300,tb-42);x.lineTo(300,tb);x.stroke();dash(x,[196,tt+104,300,tt+126,404,tt+104],'rgba(255,255,255,.35)',2.5);}
  if(FC)x.setTransform(1,0,0,1,0,0);}
  x=X0;o=O0;if(FC){const dl=Math.atan2(80*sT,112*cT);x.save();x.translate(300,0);x.scale(kT,1);x.translate(-300,0);torsoRef();x.restore();x.save();x.clip();x.fillStyle=coat;x.fillRect(100,tt-20,400,tb-tt+60);pwrap(x,TB[0],TB[1],300,106,112*kT,dl,tt-30,tb-tt+60);
    const xr=300+112*kT,g1=x.createLinearGradient(xr-94*kT,0,xr,0);g1.addColorStop(0,'rgba(30,15,40,0)');g1.addColorStop(.45,'rgba(30,15,40,.13)');g1.addColorStop(1,'rgba(30,15,40,.26)');x.fillStyle=g1;x.fillRect(xr-94*kT,tt-10,120,tb-tt+20);const g2=x.createLinearGradient(0,tt,0,tt+46);g2.addColorStop(0,'rgba(30,15,40,.2)');g2.addColorStop(1,'rgba(30,15,40,0)');x.fillStyle=g2;x.fillRect(170,tt,260,46);
    const xl=300-112*kT,g3=x.createLinearGradient(xl,0,xl+46,0);g3.addColorStop(0,'rgba(255,255,255,.3)');g3.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g3;x.fillRect(xl,tt+20,50,tb-tt-40);x.restore();x.save();x.translate(300,0);x.scale(kT,1);x.translate(-300,0);torsoRef();x.restore();x.lineWidth=K(12);x.strokeStyle=PINK;x.stroke();}
  if(sit>.5){x.translate(0,-UY);legs();x.translate(0,UY);}   // seated legs come toward camera: in front of the torso
  x.restore();
  // ---- head
  x.save();headT();
  const hx=300,hy=418,R=136,skin=o.skin||'#ffffff';
  // fur drawn like shell texturing: layers of short strands from the skin out, dark at the root, pale at the tip, breaking the outline
  const furry=(pts,f,len,n)=>{const h=i=>{const v=Math.sin(i*127.1)*43758.5;return v-Math.floor(v);};x.save();x.lineCap='round';for(let L=0;L<4;L++){const q=L/3;for(let i=0;i<n;i++){const u=h(i+L*999),[a,b,r]=pts[Math.floor(u*pts.length)],an=h(i*3+L*77)*2*PI,rr2=r*(.25+.72*Math.sqrt(h(i*7+L*31))),X=a+Math.cos(an)*rr2,Y=b+Math.sin(an)*rr2,l=len*(.6+.7*h(i*11+L)),d=an+(h(i*5+L)-.5)*1.1;x.strokeStyle=L===0?dk(f,.62):L===1?dk(f,.84):L===2?f:'#fffaf0';x.globalAlpha=L===3?.75:1;x.lineWidth=lerp(5.5,2.6,q);x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(d)*l*.5,Y+Math.sin(d)*l*.5,X+Math.cos(d)*l*.8+3,Y+Math.sin(d)*l*.8+l*.35);x.stroke();}}x.restore();};
  const flap=s2=>{const f=o.furC||'#e9dcc6',k=FC?s2*cH:s2,cs=[[hx+k*(R+10),hy-50,30],[hx+k*(R+14),hy-14,32],[hx+k*(R+10),hy+24,31],[hx+k*(R+4),hy+56,24]];furry(cs,dk(f,.5),24,70);blob(x,cs,f,7);furry(cs,f,19,150);},dep=s2=>-s2*sH;   // dep: + = nearer to us
  if(FC&&o.cap==='ushanka')for(const s2 of[-1,1])if(cH<0||dep(s2)<-.25)flap(s2);
  if(o.hairS==='side'&&!FC){blob(x,[[hx-R+4,hy-40,34],[hx-R-6,hy-6,30],[hx-R+14,hy-74,26],[hx+R-4,hy-40,34],[hx+R+6,hy-6,30],[hx+R-14,hy-74,26]],o.hair,9);}
  if(o.hairS==='bun'){x.beginPath();x.arc(hx,hy-R-10,44,0,2*PI);olf(x,o.hair,9);}
  const ears=nr=>{if(!(FC&&o.cap==='ushanka')&&o.hairS!=='long'&&o.cap!=='hard')for(const s of[-1,1]){if(FC&&(dep(s)>=-.1)!==!!nr)continue;const ex0=FC?hx+s*(R-6)*Math.cos(HH)-sH*10:hx+s*(R-6)-turn*12,ew=FC?lerp(14,24,Math.abs(sH)):22;x.beginPath();x.ellipse(ex0,hy+18,ew,26,0,0,2*PI);olf(x,skin,8);x.strokeStyle='rgba(26,18,16,.45)';x.lineWidth=K(3);x.beginPath();x.arc(ex0+s*4,hy+18,11,s>0?-PI*.5:PI*.5,s>0?PI*.5:PI*1.5);x.stroke();}};
  if(FC)ears(0);else ears(1);
  x.beginPath();x.ellipse(hx,hy,R,R*.93,0,0,2*PI);olf(x,skin,11);
  x.save();x.clip();x.filter='blur(6px)';x.fillStyle='rgba(40,30,60,.1)';x.beginPath();x.ellipse(hx-30+turn*40,hy-10,R,R*.98,0,0,2*PI);x.rect(-100,0,800,1200);x.fill('evenodd');x.filter='none';x.restore();
  if(FC&&o.hair&&(Math.abs(sH)>.2||cH<0)){const hb=1.75,xb=[-1,1].map(s2=>{const a=s2*hb+HH;return[Math.cos(a)>0,hx+R*Math.sin(a)];});x.save();x.beginPath();x.ellipse(hx,hy,R-4,R*.93-4,0,0,2*PI);x.clip();const X=cH<-.2&&!xb[0][0]&&!xb[1][0]?[hx-R-20,hx+R+20]:sH>0?[hx-R-20,xb[0][0]?xb[0][1]:hx-R-20]:[xb[1][0]?xb[1][1]:hx+R+20,hx+R+20];if(X[1]-X[0]>21){rr(x,X[0]-30*(sH>=0||cH<0),hy-R-20,X[1]-X[0]+30,R+122,46);olf(x,o.hair,8);x.strokeStyle='rgba(0,0,0,.16)';x.lineWidth=4;for(let i=0;i<7;i++){const q=X[0]+18+i*22+20*(sH>=0);if(q<X[1]-10){x.beginPath();x.moveTo(q,hy-60);x.quadraticCurveTo(q-6,hy+10,q+4,hy+60);x.stroke();}}}x.restore();}
  const lk=p.look||[0,0],ex=hx+turn*40+lk[0]*16,ey=hy+6+lk[1]*10,eg=46*(1-.16*Math.abs(turn));
  const X1=x;if(FC){x=pwb(2);if(o.glasses){x.lineWidth=K(7);x.strokeStyle=PINK;for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*74,418+4);x.lineTo(300+s*136,418+2);x.stroke();}}}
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
  if(FC){x=X1;x.save();x.beginPath();x.ellipse(hx,hy,R-3,R*.93-3,0,0,2*PI);x.clip();if(cH>-.9)pwrap(x,PWB[2],null,hx,R,R,HH,hy-R-10,2*R+60);x.restore();ears(1);}
  // hair (front) + hats
  const hX=hx+turn*8;
  if((o.hairS==='short'||o.hairS==='bun'||(o.hair&&!o.hairS))&&!(FC&&(Math.abs(sH)>.5||cH<0))){x.beginPath();x.moveTo(hX-R+4,hy-30);x.bezierCurveTo(hX-R+10,hy-R-30,hX+R-10,hy-R-40,hX+R-2,hy-30);x.bezierCurveTo(hX+80,hy-80,hX+30,hy-70,hX,hy-88);x.bezierCurveTo(hX-40,hy-70,hX-80,hy-80,hX-R+4,hy-30);x.closePath();olf(x,o.hair,9);
    x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=4;x.beginPath();x.moveTo(hX-60,hy-110);x.quadraticCurveTo(hX,hy-130,hX+60,hy-110);x.stroke();}
  if(o.hairS==='long'){x.beginPath();x.moveTo(hX-R-4,hy+10);x.bezierCurveTo(hX-R,hy-R-20,hX+R,hy-R-36,hX+R+4,hy+10);x.bezierCurveTo(hX+R-30,hy-50,hX+60,hy-80,hX+20,hy-100);x.bezierCurveTo(hX-20,hy-60,hX-90,hy-60,hX-R-4,hy+10);x.closePath();olf(x,o.hair,9);
    x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=4;x.beginPath();x.moveTo(hX-70,hy-108);x.quadraticCurveTo(hX-10,hy-136,hX+50,hy-118);x.stroke();}
  if(o.hairS==='side'){x.strokeStyle=o.hair;x.lineWidth=5;for(let i=-2;i<=2;i++){x.beginPath();x.moveTo(hx-80+i*6,hy-R+30+Math.abs(i)*3);x.quadraticCurveTo(hx+i*10,hy-R-6,hx+70+i*8,hy-R+34);x.stroke();}}
  if(o.hairS==='spiky'||o.hairS==='messy'){const n=o.hairS==='spiky'?11:9;x.beginPath();x.moveTo(hX-R+2,hy-24);for(let i=0;i<=n;i++){const a=PI*1.04+(i/n)*PI*.92,r1=R+(i%2?(o.hairS==='spiky'?46:30):6)+(o.hairS==='messy'?(i*13%17):0);x.lineTo(hX+Math.cos(a)*r1*1.02,hy-10+Math.sin(a)*r1*.95);}x.lineTo(hX+R-2,hy-24);x.bezierCurveTo(hX+70,hy-70,hX+20,hy-96,hX-10,hy-80);x.bezierCurveTo(hX-60,hy-100,hX-100,hy-60,hX-R+2,hy-24);x.closePath();olf(x,o.hair,9);
    x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=4;x.beginPath();x.moveTo(hX-50,hy-120);x.quadraticCurveTo(hX,hy-140,hX+50,hy-122);x.stroke();}
  if(o.hairS==='wild'){const n=19;x.beginPath();x.moveTo(hX-R-6,hy+6);for(let i=0;i<=n;i++){const a=PI*.92+(i/n)*PI*1.16,L=[40,70,44,88,52,64,48,96,40,84,46,92,50,72,44,98,48,66,42,58][i],r1=R+(i%2?L:L*.3);x.lineTo(hX+Math.cos(a)*r1*1.05+(i%3-1)*14,hy-14+Math.sin(a)*r1*.98);}x.lineTo(hX+R+6,hy+6);x.bezierCurveTo(hX+60,hy-60,hX-60,hy-60,hX-R-6,hy+6);x.closePath();olf(x,o.hair,9);
    x.lineWidth=K(6);x.strokeStyle=PINK;x.lineCap='round';for(const[a0,a1,b0,b1]of[[-R-4,-40,-R-70,-90],[R+2,-30,R+64,-70],[-30,-R-60,-60,-R-130],[40,-R-50,90,-R-120]]){x.beginPath();x.moveTo(hX+a0,hy+a1);x.quadraticCurveTo(hX+(a0+b0)/2+20,hy+(a1+b1)/2-20,hX+b0,hy+b1);x.stroke();}
    x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=5;for(let i=0;i<7;i++){x.beginPath();x.moveTo(hX-90+i*30,hy-R-10);x.lineTo(hX-80+i*30+(i%2?18:-14),hy-R-50);x.stroke();}}
  if(o.hairS==='botched'){   // a bad haircut: long ragged left side, shaved right side, crooked stepped fringe, a chunk bitten out of the top, one tuft
    x.beginPath();x.moveTo(hX-R-10,hy+44);x.lineTo(hX-R-22,hy+8);x.lineTo(hX-R-6,hy-12);x.lineTo(hX-R-20,hy-40);
    x.bezierCurveTo(hX-R-14,hy-R-30,hX-30,hy-R-52,hX+10,hy-R-40);x.lineTo(hX+28,hy-R-6);x.lineTo(hX+50,hy-R-44);x.bezierCurveTo(hX+R-10,hy-R-26,hX+R+4,hy-R+20,hX+R-24,hy-70);
    x.lineTo(hX+R-60,hy-62);x.lineTo(hX+40,hy-74);x.lineTo(hX+34,hy-52);x.lineTo(hX-6,hy-60);x.lineTo(hX-14,hy-34);x.lineTo(hX-56,hy-44);x.lineTo(hX-64,hy-14);x.lineTo(hX-96,hy-26);x.lineTo(hX-R+4,hy+10);x.lineTo(hX-R+8,hy+40);x.closePath();olf(x,o.hair,9);
    x.fillStyle='rgba(60,40,24,.55)';for(let i=0;i<26;i++){const a=-.9+i*.07,r=R-10-(i%3)*12;x.beginPath();x.arc(hX+Math.cos(a)*r,hy+Math.sin(a)*r*.9,3,0,7);x.fill();}
    x.lineWidth=K(7);x.strokeStyle=PINK;x.lineCap='round';x.beginPath();x.moveTo(hX-60,hy-R-30);x.quadraticCurveTo(hX-90,hy-R-90,hX-40,hy-R-110);x.stroke();
    x.fillStyle=o.hair;x.beginPath();x.moveTo(hX-70,hy-R-28);x.quadraticCurveTo(hX-100,hy-R-92,hX-40,hy-R-112);x.quadraticCurveTo(hX-74,hy-R-80,hX-50,hy-R-34);x.closePath();x.fill();x.stroke();
    // shaved stripe straight through the middle (the disaster), long ragged strands on the left, a plaster on the shaved side
    x.beginPath();x.moveTo(hX-14,hy-R-46);x.lineTo(hX+34,hy-R-40);x.lineTo(hX+22,hy-52);x.lineTo(hX-26,hy-56);x.closePath();olf(x,o.skin||'#ffffff',7);
    x.fillStyle='rgba(60,40,24,.45)';for(let i=0;i<14;i++){x.beginPath();x.arc(hX-14+(i%4)*12+((i>>2)%2)*5,hy-R-30+(i>>2)*20,2.6,0,7);x.fill();}
    x.beginPath();x.moveTo(hX-R-8,hy-6);x.lineTo(hX-R-30,hy+60);x.lineTo(hX-R-8,hy+44);x.lineTo(hX-R-20,hy+104);x.lineTo(hX-R+4,hy+70);x.lineTo(hX-R+2,hy+120);x.lineTo(hX-R+18,hy+64);x.lineTo(hX-R+10,hy+10);x.closePath();olf(x,o.hair,8);
    x.save();x.translate(hX+R-46,hy-38);x.rotate(.6);rr(x,-36,-12,72,24,8);olf(x,'#f2c9a0',5);x.fillStyle='rgba(140,90,60,.6)';for(const q of[-6,6])for(const w of[-4,4]){x.beginPath();x.arc(q,w,2,0,7);x.fill();}x.restore();
    x.beginPath();x.save();x.translate(hX+R-46,hy-38);x.rotate(-.6);rr(x,-36,-12,72,24,8);olf(x,'#f2c9a0',5);x.restore();
    x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=4;for(const[a,b]of[[-80,-R-10],[-40,-R-20],[70,-R-14]]){x.beginPath();x.moveTo(hX+a,hy+b);x.lineTo(hX+a+10,hy+b+30);x.stroke();}}
  if(o.hairS==='slick'){x.beginPath();x.moveTo(hX-R-2,hy+4);x.bezierCurveTo(hX-R-10,hy-R-40,hX-20,hy-R-70,hX+R*.5,hy-R-58);x.bezierCurveTo(hX+R+30,hy-R-48,hX+R+14,hy-R+6,hX+R+2,hy+4);x.bezierCurveTo(hX+R-20,hy-R+30,hX-10,hy-R+16,hX-R+24,hy-R+40);x.bezierCurveTo(hX-R+4,hy-50,hX-R,hy-20,hX-R-2,hy+4);x.closePath();olf(x,o.hair,9);
    x.strokeStyle='rgba(255,255,255,.75)';x.lineCap='round';for(const[w,a,b,c2,d]of[[9,-70,-R-38,40,-R-56],[5,-80,-R-14,10,-R-36],[4,10,-R-48,70,-R-46]]){x.lineWidth=w;x.beginPath();x.moveTo(hX+a,hy+b);x.quadraticCurveTo(hX+(a+c2)/2,hy+b-22,hX+c2,hy+d);x.stroke();}
    x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=4;x.beginPath();x.moveTo(hX-R*.45,hy-R+30);x.quadraticCurveTo(hX-R*.3,hy-R-20,hX-R*.1,hy-R-50);x.stroke();}
  if(o.goggles){x.beginPath();x.rect(hx-R+2,hy-108,2*R-4,22);olf(x,'#3a3a44',6);rr(x,hX-96,hy-128,192,58,26);olf(x,'#bfe6f5',8);x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.ellipse(hX-50,hy-112,26,7,-.2,0,2*PI);x.fill();
    x.lineWidth=K(5);x.strokeStyle=PINK;x.beginPath();x.moveTo(hX,hy-128);x.lineTo(hX,hy-70);x.stroke();}
  const cap=o.cap,cc=o.capC;
  if(cap==='helmet'){x.beginPath();x.moveTo(hX-R-14,hy-44);x.bezierCurveTo(hX-R-6,hy-240,hX+R+6,hy-240,hX+R+14,hy-44);x.quadraticCurveTo(hX,hy-64,hX-R-14,hy-44);x.closePath();olf(x,cc,9);
    x.save();x.clip();x.strokeStyle='rgba(30,30,10,.3)';x.lineWidth=3;for(let i=-10;i<10;i++){x.beginPath();x.moveTo(hX+i*26,hy-230);x.lineTo(hX+i*26+90,hy-40);x.moveTo(hX+i*26+90,hy-230);x.lineTo(hX+i*26,hy-40);x.stroke();}
    x.fillStyle='rgba(0,0,0,.16)';x.beginPath();x.ellipse(hX+80,hy-120,70,100,0,0,2*PI);x.fill();x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.ellipse(hX-60,hy-170,30,14,-.4,0,2*PI);x.fill();x.restore();
    x.beginPath();x.rect(hX-R-4,hy-92,2*R+8,18);olf(x,dk(cc,.85),5);x.lineWidth=K(6);x.strokeStyle=PINK;for(const s2 of[-1,1]){x.beginPath();x.moveTo(hX+s2*(R-8),hy-50);x.quadraticCurveTo(hX+s2*(R-22),hy+70,hX+s2*40,hy+R*.86);x.stroke();}}
  // cable knit: rows of V stitches with crossing rope cables
  const knit=(x0,y0,w,h,c,step=15)=>{x.save();x.lineCap='round';for(let a=0;a*step<w+step;a++)for(let b=0;b*step*.8<h+step;b++){const X=x0+a*step,Y=y0+b*step*.8;x.strokeStyle=(a%4===3)?dk(c,.66):dk(c,.82);x.lineWidth=2.6;x.beginPath();x.moveTo(X-step*.34,Y-step*.3);x.lineTo(X,Y+step*.22);x.lineTo(X+step*.34,Y-step*.3);x.stroke();}
    for(let a=0;a*step*4<w;a++){const X=x0+(a*4+1.4)*step;for(let b=0;b*34<h+34;b++){const Y=y0+b*34;for(const s2 of[1,-1]){for(const[lw,col]of[[15,dk(c,.6)],[10.5,s2>0?c:dk(c,.93)],[3,'rgba(255,255,255,.35)']]){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();x.moveTo(X-s2*11,Y);x.bezierCurveTo(X-s2*11,Y+15,X+s2*11,Y+19,X+s2*11,Y+34);x.stroke();}}}}x.restore();};
  const emb=hx+(R-14)*sH;if(cap==='ushanka'){const f=o.furC||'#e9dcc6';if(FC){for(const s2 of[-1,1])if(cH>=0&&dep(s2)>=-.25)flap(s2);}else for(const s2 of[-1,1]){const cs=[[hX+s2*(R+10),hy-50,30],[hX+s2*(R+14),hy-14,32],[hX+s2*(R+10),hy+24,31],[hX+s2*(R+4),hy+56,24]];furry(cs,dk(f,.5),24,70);blob(x,cs,f,7);furry(cs,f,19,150);}
    x.beginPath();x.moveTo(hX-R+4,hy-84);x.bezierCurveTo(hX-R+2,hy-232,hX+R-2,hy-232,hX+R-4,hy-84);x.closePath();olf(x,cc||'#a8541e',9);x.save();x.clip();x.fillStyle='rgba(0,0,0,.14)';x.fillRect(hX+48,hy-230,120,160);const lg=x.createRadialGradient(hX-50,hy-180,4,hX-50,hy-180,90);lg.addColorStop(0,'rgba(255,255,255,.34)');lg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=lg;x.fillRect(hX-R,hy-232,2*R,150);x.strokeStyle='rgba(60,25,5,.45)';x.lineWidth=4;x.beginPath();x.moveTo(hX+60*sH,hy-200);x.lineTo(emb*(cH>0)+(cH>0?0:hX-(R-14)*sH),hy-90);x.stroke();x.setLineDash([8,7]);x.lineWidth=2.5;x.beginPath();x.moveTo(hX+60*sH+9,hy-200);x.lineTo(emb*(cH>0)+(cH>0?0:hX-(R-14)*sH)+9,hy-90);x.stroke();x.restore();
    const n=11,cs=[];for(let i=0;i<n;i++){const u=i/(n-1)*2-1;cs.push([hX+u*(R-2),hy-98+Math.abs(u)*12+(i%2)*5,30]);}furry(cs,dk(f,.5),23,150);blob(x,cs,f,7);furry(cs,f,18,330);
    if(cH>.12){x.beginPath();x.ellipse(emb,hy-104,17*Math.max(.35,cH),17,0,0,2*PI);olf(x,'#e8b02a',5);x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.arc(emb-5*cH,hy-109,5*Math.max(.4,cH),0,7);x.fill();}}
  if(cap==='beanie'){const c=cc||'#f2b61e',c2=o.capC2||'#ffffff';x.beginPath();x.moveTo(hX-R+6,hy-74);x.bezierCurveTo(hX-R+2,hy-236,hX+R-2,hy-236,hX+R-6,hy-74);x.closePath();olf(x,c,9);x.save();x.clip();knit(hX-R-4-60+(((HH*R)%60)+60)%60,hy-222,2*R+68,150,c);x.fillStyle='rgba(0,0,0,.13)';x.fillRect(hX+52,hy-240,120,180);x.restore();
    rr(x,hX-R-2,hy-106,2*R+4,47,20);olf(x,c2,9);x.save();rr(x,hX-R-2,hy-106,2*R+4,47,20);x.clip();for(let i=-10;i<11;i++){const q=hX+i*15+((HH*R)%15);x.strokeStyle='rgba(70,60,80,.3)';x.lineWidth=4;x.beginPath();x.moveTo(q,hy-108);x.lineTo(q,hy-56);x.stroke();}x.restore();
    const pm2=[[hX-18,hy-208,24],[hX+18,hy-208,24],[hX,hy-226,26],[hX,hy-198,24]];furry(pm2,dk(c2,.55),20,60);blob(x,pm2,c2,6);furry(pm2,c2,17,110);}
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
  for(const[s2,key,S]of armsList){if(prof&&pw>=.5&&key===backKey||farK(key))continue;drawArm(s2,key,[S[0],S[1]+UY],prof&&key===backKey?pw:0);}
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
// facing: a beat's at:'cam'|[x,z] (a world spot) or rel:degrees (from the camera, + = screen right) turns the body; hd: the same for the head alone (default: like the body).
// Pinning: a beat's hLw / hRw / fLw / fRw = [x,y,z] in the world keeps that hand or foot exactly on it (rail, rung, lever), whatever the camera does. trav = metres walked so far
// (+ tw 0..1 = how much he is moving): a planted walk cycle, the standing foot never skates; run:1 with it runs. See walkTo() for both.
const PV=[new THREE.Vector3(),new THREE.Vector3()];function w2p(P,q){const s=P.g.scale.y||1,a=P.g.rotation.y,c=Math.cos(a),n=Math.sin(a),L=(X,Y,Z)=>{const x=X-P.g.position.x,z=Z-P.g.position.z;return[(x*c-z*n)/s,(Y-P.g.position.y)/s,(x*n+z*c)/s];},A=L(camera.position.x,camera.position.y,camera.position.z),B=L(...q),u=A[2]/((A[2]-B[2])||1e-6);
  const lx=(A[0]+(B[0]-A[0])*u)*(P.pl.scale.x<0?-1:1),ly=A[1]+(B[1]-A[1])*u;return[(lx/(P.HT*P.W/P.H)+.5)*P.W,(1-ly/P.HT)*P.H];}
// walkTo(t,t0,t1,[x0,z0],[x1,z1]) -> {x,z,trav,tw,at}: eased start and stop, use the fields in pput + the beat
function walkTo(t,t0,t1,a,b){const D=Math.hypot(b[0]-a[0],b[1]-a[1]),T=t1-t0,e=Math.min(.28,T*.3),V=D/(T-e),u=cl(t-t0,0,T),d=u<e?V*u*u/(2*e):u>T-e?D-V*(T-u)*(T-u)/(2*e):V*(u-e/2),k=D?d/D:0;return{x:lerp(a[0],b[0],k),z:lerp(a[1],b[1],k),trav:d,tw:cl(Math.min(u/e,(T-u)/e)*1.4),at:[b[0]+(b[0]-a[0])*9,b[1]+(b[1]-a[1])*9]};}
const pwr=a=>Math.atan2(Math.sin(a),Math.cos(a));
function pface(P,t,beats,i){const q=P.g.position,ch=Math.atan2(camera.position.x-q.x,camera.position.z-q.z),ang=(b,head)=>{const e=b[2]||{};let v=head&&e.hd!=null?e.hd:(e.at??e.rel);if(v==null)v='cam';if(v==='cam')return 0;if(typeof v==='number')return v*PI/180;return pwr(Math.atan2(v[0]-q.x,v[1]-q.z)-ch);};
  const mix=(head,D,L)=>{let r=ang(beats[0],head);for(let k=1;k<=i;k++){const u=cl((t-beats[k][0]-L)/D);if(u<=0)break;const e=ang(beats[k],head);r=r+pwr(e-r)*ez(u);}return pwr(r);},m=P.pl.scale.x<0?-1:1;return[m*mix(0,.46,.08),m*mix(1,.34,0)];}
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
  p._g=null;p._sa=null;p._pw=0;p._pd=0;p._nk=p._nk||0;p._pin=null;for(const k2 of['hL','hR','fL','fR']){const f=q=>q&&q[k2+'w'],u=pa?ez(cl((t-b[0])/.24)):1,A=f(P1),B=u<1?f(pa):null;if(A||B){const w=A?(B?1:u):1-u,q=A&&B?mixA3(w2p(P,B),w2p(P,A),u):w2p(P,A||B);(p._pin||(p._pin={}))[k2]=[q[0],q[1],w];if(k2[0]==='h')p._nk=Math.max(p._nk,w);}}const FCE=beats.some(q=>q[2]&&(q[2].at!=null||q[2].rel!=null||q[2].hd!=null));if(FCE)[p._th,p._hd]=pface(P,t,beats,i);const sth=FCE?Math.sin(p._th):0;
  p._ft=null;if(P1.trav!=null||(pa&&pa.trav!=null&&dt<.2)){const Q=P1.trav!=null?P1:pa,w=(Q.tw??1)*(P1.trav!=null?1:1-dt/.2),rn=Q.run?1:0,ct=FCE?Math.cos(p._th):1,sc0=P.g.scale.y||1,kx=1200/(P.HT*sc0),A=(rn?.34:.23)*sc0,sf0=rn?.4:.58,cyc=2*A/sf0,ph=Q.trav/cyc;p._ft={};
    for(const s of[-1,1]){const c=fr(ph+(s>0?.5:0)+1e3);let xf,l=0,ti;if(c<sf0){const v=c/sf0;xf=A*(1-2*v);ti=v<.18?-.38*(1-v/.18):v>.68?.62*(v-.68)/.32:0;}else{const v=(c-sf0)/(1-sf0);xf=-A+2*A*ez(v);l=(rn?.24:.12)*sc0*Math.sin(PI*Math.pow(v,.8));ti=lerp(.62,-.38,ez(v));}
      if(ti>0)l+=ti*.05*sc0;p._ft[s]=[xf*kx*sth*w,(xf*kx*.2*ct-l*kx)*w,ti*w*(Math.abs(sth)>.2?sth:0)];
      const key=s<0?'hL':'hR',sf=-xf/A;if(!p.noSwing&&!(p.prop&&(p.propHand||'R')===key.slice(1))&&!(p._pin&&p._pin[key])){if(Math.abs(sth)>.3){const u=lerp(.5,.8,rn)*sf+.06;(p._sa||(p._sa={}))[key]={u,f:u+lerp(.3,1.2,rn)+.25*Math.max(0,sf),w:w*cl((Math.abs(sth)-.3)/.2)};}
        else p[key]=[lerp(p[key][0],300+s*88+s*sf*18,w),lerp(p[key][1],rn?720-sf*50:790-sf*46,w)];}}
    p._pd=Math.sign(sth)||1;p._nk=Math.max(p._nk,w);const b2=Math.cos(ph*4*PI);p.bob=(p.bob||0)+(rn?-16:-9)*(.5-.5*b2)*w+4*w;p.lean=(p.lean||0)+(rn?.13:.05)*sth*w+.028*Math.sin(ph*2*PI)*ct*w;p.tilt=(p.tilt||0)-.03*Math.sin(ph*2*PI)*w;if(FCE)p._th+=.14*Math.sin(ph*2*PI)*w;}
  {const G1=gOf(P1),G0=gOf(pa);let A=null,w=0,d=0;
    const sameDir=G0&&G1&&G0.d===G1.d;
    let wa=0;const AD=pa?cl(.25+Math.max(...['hL','hR'].map((k2,j)=>{const q=(G0?P1:pa)[k2];return q?Math.hypot(q[0]-(j?384:216),q[1]-770):0;}))/900,.45,.75):.45;   // arms blend slower than legs (a big arm move needs ~.45 s), so hands never snap into or out of a swing
    if(G1&&sameDir&&dt<.25){const u=ez(cl(dt/.25)),x=GAIT(G0),y=GAIT(G1);A={};for(const k2 in x)A[k2]=lerp(x[k2],y[k2],u);w=wa=1;d=G1.d;}
    else if(G1&&G0&&!sameDir&&dt<.4){const h=dt<.2;A=GAIT(h?G0:G1);w=wa=h?1-ez(dt/.2):ez((dt-.2)/.2);d=h?G0.d:G1.d;}
    else if(G1){A=GAIT(G1);w=G0?1:ez(cl(dt/.25));wa=G0?1:ez(cl(dt/AD));d=G1.d;}
    else if(G0&&dt<AD){A=GAIT(G0);w=1-ez(cl(dt/.25));wa=1-ez(cl(dt/AD));d=G0.d;}
    if(FCE)d=Math.abs(sth)>.3?Math.sign(sth):0;
    if(A&&(w>0||wa>0)){
      // leg phase is integrated beat by beat, so changing speed never makes the legs skip
      let ph=FR?FR.ph||0:0;for(let k=0;k<=i;k++){const Gk=gOf(mk(beats[k]));if(!Gk)continue;const e=k<i?beats[k+1][0]:t;ph+=GAIT(Gk).rate*Math.max(0,e-Math.max(beats[k][0],k===0&&FR?t0:-1e9));}
      if(!G1&&G0)ph+=A.rate*dt;   // gait fading out: legs keep stepping as they slow
      P._ph=ph;if(o.wph!=null)ph=o.wph;else ph+=ph0;
      p._g={ph,d,sw:(d?A.sw:0)*w,sw2:A.sw*w,lift:A.lift*w,w};p._nk=Math.max(p._nk,wa);p.bob+=-A.bob*w*Math.abs(Math.cos(ph));
      p.lean=(p.lean||0)+(FCE?sth*A.lean*w:d?d*A.lean*w:0);p.tilt=(p.tilt||0)+.025*Math.sin(ph)*A.tl*w;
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
    if(act==='scared'){const u=cl(bt/.35);p.lean=(p.lean||0)+dd*.13*Math.sin(u*PI/2);p.crouch=(p.crouch||0)+30*Math.sin(cl(bt/.4)*PI);p.sq-= .06*Math.sin(cl(bt/.3)*PI);
      if(bt<.45){const h=Math.sin(cl(bt/.45)*PI)*.12;P._actJ=h;}}
    else if(act==='laugh'){const sh=Math.sin(t*13);p.crouch=(p.crouch||0)+12+5*sh;p.bob=(p.bob||0)+10*Math.abs(sh);p.hdrop=30+6*sh;p.tilt=(p.tilt||0)+.08+.05*Math.sin(t*7);p.lean=(p.lean||0)+.05;p.mouth=.75+.25*Math.abs(sh);p.sq+=.03*sh;}
    else if(act==='facepalm'){const u=cl(bt/.4);p.hdrop=26*u;p.tilt=(p.tilt||0)+.1*u;p.crouch=(p.crouch||0)+10*u;}
    else if(act==='shout'){const u=cl(bt/.25);p.lean=(p.lean||0)+(p.dir||1)*.1*u;p.sq-=.05*u;p.tilt=(p.tilt||0)+(p.dir||1)*.05;}
    else if(act==='sneak'){p.crouch=(p.crouch||0)+58;p.lean=(p.lean||0)+(p.dir||1)*.06;}
    else if(act==='faint'){const u=cl((bt-.15)/.5),f=u<1?u*u:1;P._faint=f;}}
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
function pupExtra(o,opt={}){const oo={...(typeof o==='string'?OUTFIT[o]:o)};const FA=opt.face!=null?{rel:opt.face}:{};delete oo.prop;const P=pup(oo),NF=opt.frames||8,fr=[];P.lwFix=opt.lw||1.9;
  const bake=(beats,t,wph)=>{prun(P,t,beats,{wph});const c=document.createElement('canvas');c.width=P.W/2;c.height=P.H/2;c.getContext('2d').drawImage(P.c,0,0,c.width,c.height);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;return tx;};
  for(let i=0;i<NF;i++)fr.push(bake([[0,'down',{walk:1,dir:1,eyes:'open',smile:.5}]],0,i/NF*2*PI));
  const idle=[bake([[0,'down',{eyes:'open',smile:.5,...FA}]],0),bake([[0,'hips',{eyes:'open',smile:.6,...FA}]],1.3),bake([[0,'down',{eyes:'closed',smile:.5,...FA}]],2)];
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

// ===== LK captions: 2-3 word phrases, word-by-word karaoke highlight (Montserrat Black, white + thick dark stroke)
// LK_capInit(words,{key:/regex/,y:68,size:84}) once; LK_capTick(t,{key,y,yAt:t=>y%|null}) every frame.
const LK_cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const LK_back=(x,s=1.9)=>{x=LK_cl(x);return 1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2);};
let LK_PHR=[],LK_box=null,LK_cur=-1,LK_sp=[];
function LK_capInit(words,opts={}){
  const clean=s=>s.replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu,'').trim();
  LK_PHR=[];let cur=null;
  for(const w0 of words){const w={w:clean(w0.w),s:w0.s,e:w0.e};if(!w.w)continue;
    if(cur&&(cur.ws.length>=3||cur.txt.length+w.w.length>15||/[.,!?;:]["”]?$/.test(cur.txt)||w.s-cur.e>.3)){LK_PHR.push(cur);cur=null;}
    if(!cur)cur={txt:w.w,s:w.s,e:w.e,ws:[w]};else{cur.txt+=' '+w.w;cur.e=w.e;cur.ws.push(w);}}
  if(cur)LK_PHR.push(cur);
  if(!document.getElementById('lkcss')){const st=document.createElement('style');st.id='lkcss';st.textContent=
    `.lkc{position:absolute;left:50%;font-family:Mont;font-weight:900;white-space:nowrap;line-height:1;letter-spacing:-1px;text-align:center;pointer-events:none;will-change:transform,opacity}
     .lkc span{display:inline-block;margin:0 .34em;color:#fff;paint-order:stroke fill;-webkit-text-stroke:16px #120d0a;text-shadow:0 7px 0 rgba(10,6,4,.55),0 10px 22px rgba(0,0,0,.35);transform-origin:50% 60%;will-change:transform}`;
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

// ===== THE ENGINE LEFT RUNNING (Dec 22): snowy Christmas rail yard, two hand-built glossy diesels, cutaway engine, freezer, bunk room.
// tracks: C (Christmas train) x=-7, A (hers, No. 8) x=0, B (his, No. 21) x=7. Local +z of every loco is forward.
const TA=0,TB=7,TC=-7,TD=14.5,TRK=[TC,TA,TB,TD];
const speck=(x,w,h,n,cols,r0,r1,a0,a1)=>{for(let i=0;i<n;i++){x.fillStyle=cols[Math.floor(rnd()*cols.length)];x.globalAlpha=a0+rnd()*(a1-a0);x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(r0,r1),R(r0,r1)*.7,rnd()*3,0,7);x.fill();}x.globalAlpha=1;};
const TX={
 snow:ctex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);speck(x,w,h,130,['#dfeafb','#eef4ff','#e6eefa'],14,50,.2,.5);speck(x,w,h,1500,['#cfdcf2','#ffffff','#dbe6f8'],1,3,.3,.8);}),
 ballast:ctex(512,512,(x,w,h)=>{x.fillStyle='#8d8780';x.fillRect(0,0,w,h);for(let i=0;i<1300;i++){const v=R(105,200);x.fillStyle=`rgb(${v},${v*.97},${v*.93})`;x.strokeStyle='rgba(50,44,44,.6)';x.lineWidth=1.5;x.beginPath();const a=rnd()*w,b=rnd()*h,r=R(5,12);for(let q=0;q<6;q++)x.lineTo(a+Math.cos(q*1.05)*r*R(.7,1.1),b+Math.sin(q*1.05)*r*R(.7,1.1));x.closePath();x.fill();x.stroke();}for(let i=0;i<120;i++){const a=rnd()*w,b=rnd()*h,r=R(7,24);x.fillStyle='#b9c6de';for(let q=0;q<4;q++){x.beginPath();x.arc(a+(q-1.5)*r*.7,b+3+((q*7)%3)*r*.2,r*.62,0,7);x.fill();}x.fillStyle='#fbfdff';for(let q=0;q<4;q++){x.beginPath();x.arc(a+(q-1.5)*r*.7,b+((q*7)%3)*r*.2,r*.58,0,7);x.fill();}};}),
 brick:ctex(512,512,(x,w,h)=>{x.fillStyle='#e2d2bd';x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let q=-1;q<9;q++){const v=R(.8,1.1);x.fillStyle=`rgb(${182*v},${84*v},${60*v})`;x.fillRect(q*64+(r%2)*32+2,r*32+2,60,27);}}),
 wood:ctex(256,256,(x,w,h)=>{x.fillStyle='#8a5c36';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle=`rgba(50,28,12,${R(.1,.3)})`;x.fillRect(0,rnd()*h,w,R(1,3));}for(let i=0;i<4;i++){x.fillStyle='rgba(35,18,8,.7)';x.fillRect(0,i*64,w,4);}}),
 iron:ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);speck(x,w,h,900,['#cdd2da','#eef0f4','#b4bac4'],1,4,.25,.6);}),
};
const rep=(t,a,b)=>{const c=t.clone();c.wrapS=c.wrapT=THREE.RepeatWrapping;c.repeat.set(a,b);c.needsUpdate=true;return c;};
const plank=c=>LM(c,{map:rep(TX.wood,1,1)});
// ---- sky, clouds, far mountains (follow the camera)
const FARG=G(scene);
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,.3,1)},sc:{value:new THREE.Color()},st:{value:0},au:{value:0},tm:{value:0},ss:{value:-1},sA:{value:new THREE.Vector3(0,.5,-1)},sB:{value:new THREE.Vector3(1,.3,-1)}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 a,b,c,sd,sc;uniform float st,au,tm,ss;uniform vec3 sA,sB;float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
 vec3 aurora(vec3 n){vec3 o=vec3(0.);if(n.y<.05)return o;float dt=.5+.5*h2(gl_FragCoord.xy);
  for(int i=0;i<30;i++){float s=(float(i)+dt)/30.,h=1.+1.5*s;vec2 p=n.xz/(n.y+.12)*h*.62;p.y+=.55*sin(p.x*1.1+tm*.22)+.8*vn(p*.8+vec2(tm*.07,3.));float d=abs(fract(p.y*.42)-.5)*2.;float band=exp(-pow(d*5.2,2.));float ray=.45+.75*vn(vec2(p.x*7.+tm*.35,floor(p.y*.42)*9.));o+=band*ray*mix(vec3(.12,1.,.55),vec3(.62,.25,1.),smoothstep(.12,.85,s))*exp(-s*2.1);}
  return o*.115*smoothstep(.05,.24,n.y)*(1.-.45*smoothstep(.6,1.,n.y));}
 float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
 void main(){vec3 n=normalize(d);float y=n.y;vec3 q=mix(c,b,smoothstep(0.,.22,y));q=mix(q,a,smoothstep(.18,.75,y));float s=max(0.,dot(n,normalize(sd)));q+=sc*(pow(s,40.)*.5+pow(s,900.)*1.8+pow(s,6.)*.18);
 if(st>0.){vec3 g=n*90.,i=floor(g);float r=h3(i);vec3 f=fract(g)-.5;float m=step(.965,r)*smoothstep(.34,.05,length(f));q+=st*m*vec3(1.,.96,.85)*smoothstep(.03,.2,y);}if(au>0.)q+=au*aurora(n);if(ss>=0.&&ss<=1.){float h=min(1.,ss*1.25),t0=max(0.,h-.38);vec3 A=normalize(mix(sA,sB,t0)),B=normalize(mix(sA,sB,h)),e=B-A;float w=clamp(dot(n-A,e)/dot(e,e),0.,1.),dd=length(n-A-e*w);float fd=smoothstep(1.,.8,ss);q+=fd*(vec3(1.4,1.5,1.7)*exp(-dd*dd*9e5)*w*w*2.6+vec3(.5,.7,1.)*exp(-dd*dd*6e4)*w*.8+vec3(2.)*exp(-pow(length(n-B),2.)*2.2e5));}gl_FragColor=vec4(q,1.);}`});
FARG.add(new THREE.Mesh(new THREE.SphereGeometry(800,48,32),skyM));
const cloudT=[0,1,2].map(()=>ctex(512,256,(x,w,h)=>{const cs=[];for(let i=0;i<26;i++){const u=rnd();cs.push([60+u*390,190-Math.sin(u*PI)*R(0,95),R(22,54)*(.5+.6*Math.sin(u*PI))]);}x.save();x.beginPath();x.rect(0,0,w,214);x.clip();x.filter='blur(3px)';for(const[dy,col]of[[0,'#c3d3ee'],[-10,'#e6eefb'],[-20,'#ffffff']]){x.fillStyle=col;for(const[a,b,r]of cs){x.beginPath();x.arc(a+dy*.5,b+dy,r*(1+dy*.012),0,7);x.fill();}}x.restore();}));
const CL=[];for(let i=0;i<20;i++){const a=i/20*2*PI+R(-.1,.1),r=R(430,640),m=new THREE.Mesh(new THREE.PlaneGeometry(1,.5),new THREE.MeshBasicMaterial({map:cloudT[i%3],transparent:true,depthWrite:false,fog:false}));const s=R(110,220);m.scale.set(s,s*.8,1);m.position.set(Math.sin(a)*r,R(90,250),Math.cos(a)*r);m.lookAt(0,20,0);FARG.add(m);CL.push(m);}
// jagged snowy mountains: rock colour low, snow on top (vertex colours x mood tint)
const hillM=[0,1].map(()=>new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}));
{const hs=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v);},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=ez(x-i),b=ez(y-j);return lerp(lerp(hs(i,j),hs(i+1,j),a),lerp(hs(i,j+1),hs(i+1,j+1),a),b);};
 const ridged=(x,y)=>{let f=.0105,amp=1,w=1,v=0;for(let o=0;o<6;o++){let n=1-Math.abs(vn(x*f+o*17.3,y*f+o*9.1)*2-1);n*=n*w;w=cl(n*2.1);v+=n*amp;f*=2.07;amp*=.5;}return v/1.7;};
 const NA=420,NR=34,pos=[],col=[],ix=[],H=(a,q)=>{const r=lerp(500,790,q),e=Math.sin(PI*Math.min(1,q*1.25+.02));return Math.pow(ridged(Math.sin(a)*r+900,Math.cos(a)*r+900),1.25)*205*e*(.72+.28*Math.sin(a*3+1))-14;};
 const L=new THREE.Vector3(-.62,.5,.6).normalize(),nv=new THREE.Vector3(),e1=new THREE.Vector3(),e2=new THREE.Vector3();
 for(let j=0;j<=NR;j++)for(let i2=0;i2<=NA;i2++){const a=(i2%NA)/NA*2*PI,q=j/NR,r=lerp(500,790,q),y=H(a,q);pos.push(Math.sin(a)*r,y,Math.cos(a)*r);const da=.012,dq=.02,p=(A,Q)=>{const r2=lerp(500,790,Q);return new THREE.Vector3(Math.sin(A)*r2,H(A,Q),Math.cos(A)*r2);};const c0=p(a,q);e1.copy(p(a+da,q)).sub(c0);e2.copy(p(a,q+dq)).sub(c0);nv.crossVectors(e2,e1).normalize();if(nv.y<0)nv.negate();
  const li=.5+.62*Math.max(0,nv.dot(L)),sn=cl((nv.y-.42)*4+(y-40)/70),hz=cl(1-y/60)*.35;const S=[1.0*li,1.02*li,1.08*li],K2=[.44*li,.52*li,.7*li];for(let c=0;c<3;c++)col.push(lerp(lerp(K2[c],S[c],sn),.94,hz));}
 for(let j=0;j<NR;j++)for(let i2=0;i2<NA;i2++){const A=j*(NA+1)+i2,B=A+NA+1;ix.push(A,B,A+1,A+1,B,B+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);const m=new THREE.Mesh(g,hillM[0]);m.frustumCulled=false;FARG.add(m);}
[[470,30,1]].forEach(([r,hh,i])=>{const n=200,pos=[],col=[],s=[];const H=[];for(let j=0;j<=n;j++){const a=j%n;H.push(hh*(i?.5+.22*Math.sin(a*.22)+.12*Math.sin(a*.83)+.06*R(-1,1):.42+.34*Math.abs(Math.sin(a*.157+1))+.2*Math.abs(Math.sin(a*.41))+.05*R(-1,1)));}H[n]=H[0];
 for(let j=0;j<=n;j++){const a=j/n*2*PI,q=[-20,H[j]*(i?.7:.42+.12*Math.sin(j*1.7)),H[j]];q.forEach((y,v)=>{pos.push(Math.sin(a)*r,y,Math.cos(a)*r);const c=i?[[.62,.72,.8],[.72,.82,.88],[1,1,1]][v]:[[.62,.7,.86],[.66,.74,.9],[1,1,1]][v];col.push(...c);});if(j<n)for(const v of[0,1]){const A=j*3+v,B=A+3;s.push(A,B,A+1,A+1,B,B+1);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(s);const m=new THREE.Mesh(g,hillM[i]);m.frustumCulled=false;FARG.add(m);});
// ---- ground
const YD=G(scene);   // everything in the yard
const td=x=>Math.min(...TRK.map(q=>Math.abs(x-q)));
const nz=(x,z)=>.5+.25*Math.sin(x*1.1+z*.37)+.17*Math.sin(z*.93-x*.6)+.12*Math.sin(x*2.3+z*1.9);
const gy=(x,z)=>{const s=ez(cl((td(x)-1.75)/.9));const d=Math.max(0,Math.abs(x)-27),q=cl(d/70);return s*(.1+.2*nz(x,z))+q*q*(16+9*Math.sin(z*.03+x*.02)+5*Math.sin(z*.07))+(d>0?.4*Math.sin(x*.25)*Math.sin(z*.2)*cl(d/8):0);};
const snowM=new THREE.MeshStandardMaterial({color:0xffffff,map:rep(TX.snow,1,1),roughness:.85,metalness:0});
{const mk=(x0,x1,z0,z1,nx,nzz)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0,nx,nzz);g.rotateX(-PI/2);g.translate((x0+x1)/2,0,(z0+z1)/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,gy(x,z)-(td(x)<1.75?.06:0));u.setXY(i,x/7,z/7);}g.computeVertexNormals();const m=add(YD,g,snowM);m.castShadow=false;};
 mk(-28,28,-45,95,150,260);mk(-28,28,-330,-45,40,110);mk(-28,28,95,420,40,110);mk(-300,-28,-330,420,50,100);mk(28,300,-330,420,50,100);}
{const bl=LM(0xffffff,{map:rep(TX.ballast,1,1)}),b=new Bld(),st=GL(0xc2c8d2,.22,.8),dk=LM(0x5a4636),slp=LM(0x7a5638,{map:TX.wood}),sn=LM(0xffffff);
 for(const x of TRK){const sh=new THREE.Shape([[-1.9,0],[-1.45,.2],[1.45,.2],[1.9,0]].map(q=>new THREE.Vector2(...q)));const g=new THREE.ExtrudeGeometry(sh,{depth:750,bevelEnabled:false});const uv=g.attributes.uv,ps=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,ps.getX(i)/2.4,ps.getZ(i)/2.4);g.translate(x,0,-330);const m=add(YD,g,bl);m.castShadow=false;
  for(const s of[-.72,.72]){b.box(.09,.07,750,st,[x+s,.43,45]);b.box(.05,.14,750,dk,[x+s,.34,45]);}}
 for(const[g,m]of b.geos())add(YD,g,m);
 const sg=new THREE.BoxGeometry(2.5,.13,.26),cg=new THREE.BoxGeometry(.7,.05,.2);const N=TRK.length*560,A=new THREE.InstancedMesh(sg,slp,N),B=new THREE.InstancedMesh(cg,sn,N),M=new THREE.Matrix4();let i=0;for(const x of TRK)for(let q=0;q<560;q++){const z=-150+q*.85;M.makeTranslation(x,.24,z);A.setMatrixAt(i,M);M.makeTranslation(x+R(-1,1)*.35,.315,z);B.setMatrixAt(i,M);i++;}A.receiveShadow=B.receiveShadow=true;A.frustumCulled=B.frustumCulled=false;YD.add(A,B);}
const inst=(P,geo,mat,list,sh=1)=>{const m=new THREE.InstancedMesh(geo,mat,list.length),c=new THREE.Color();list.forEach(([x,y,z,s,ry,col,sy],j)=>{m.setMatrixAt(j,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry||0,0)),new THREE.Vector3(s,s*(sy||1),s)));m.setColorAt(j,c.set(col??0xffffff));});m.castShadow=!!sh;m.receiveShadow=true;m.frustumCulled=false;P.add(m);return m;};
// ---- snowy pines: ragged tiers, green skirts, snow on the shoulders
function pineGeo(seed0){const gs=[],c=new THREE.Color();const s0=seed;seed=seed0;const T=6;for(let k=0;k<T;k++){const u=k/T,r=1.75*(1-u*.8),h=1.7*(1-u*.35),y=1.1+k*.98;const n=26,g=new THREE.ConeGeometry(r,h,n,3,true);const p=g.attributes.position,col=[];for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),v=(Y+h/2)/h,a=Math.atan2(Z,X),q=1+.17*Math.sin(a*7+k*2)*(1-v)+.07*Math.sin(a*13+k);p.setXYZ(i,X*q,Y-(1-v)*.22*(.5+.5*Math.sin(a*7+k*2)),Z*q);const sn=v>.28?1:0;if(sn)c.setRGB(1.06,1.08,1.14);else c.setRGB(.2,.5,.34).multiplyScalar(.8+.4*rnd());col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*Math.round(7-k*.7));}gs.push(g.translate(0,y+h/2,0));}
 const t=new THREE.CylinderGeometry(.18,.26,1.5,8).translate(0,.7,0),cc=[];for(let i=0;i<t.attributes.position.count;i++)cc.push(.4,.26,.17);t.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));{const u=t.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,.5,.97);}gs.push(t);seed=s0;return mergeGeometries(gs.map(g=>g.toNonIndexed()));}
const needleT=ctex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h*.5);x.lineCap='round';for(let i=0;i<2300;i++){const u=rnd(),y0=h*(.12+.62*u),X=rnd()*w,l=R(50,105)*(.7+.3*Math.sin(X/w*2*PI*4)),dx=R(-22,22),v=Math.round(R(176,255));x.strokeStyle=`rgb(${v},${v},${v})`;x.lineWidth=R(2.6,5);const y1=Math.min(h-3,y0+l);for(const o of[-w,0,w]){x.beginPath();x.moveTo(X+o,y0);x.quadraticCurveTo(X+o+dx*.3,(y0+y1)/2,X+o+dx,y1);x.stroke();}}});needleT.wrapS=THREE.RepeatWrapping;
const pineM=LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide,map:needleT,alphaTest:.45});
{const P=[[],[],[]];const put=(x,z,s)=>P[Math.floor(rnd()*3)].push([x,gy(x,z)-.15,z,s,R(0,6),[0xffffff,0xe6eefc,0xf4fff6][Math.floor(rnd()*3)],R(.9,1.25)]);
 for(let i=0;i<150;i++)put(R(26,70),R(-110,190),R(1,1.9));for(let i=0;i<150;i++)put(-R(27,75),R(-110,190),R(1,1.9));for(let i=0;i<70;i++){const s=rnd()<.5?-1:1;put(s*R(30,120),rnd()<.5?R(-260,-110):R(190,330),R(1.4,2.4));}
 for(const[x,z,s]of[[22,-22,1.3],[23.5,-14,1.6],[24,24,1.5],[22.5,31,1.2],[24,40,1.7],[-24.5,34,1.5],[-23,44,1.3],[-24,-24,1.6],[-22,-33,1.4],[-12,-52,1.5]])put(x,z,s);
 P.forEach((l,i)=>inst(YD,pineGeo(77+i*31),pineM,l));}
// ---- materials
const C={orange:'#ef6a1a',cream:GL(0xfff0d2,.3),navy:GL(0x1d2f5c,.28,.15),black:GL(0x1d1f25,.35,.3),iron:GL(0x4a4e58,.5,.5),steel:GL(0xc8ced6,.24,.85),brass:GL(0xf0b429,.2,.85),copper:GL(0xd8743a,.22,.85),red:GL(0xd4261e,.28),teal:GL(0x12939b,.25,.05),yellow:GL(0xffc61a,.3),white:GL(0xffffff,.4),green:GL(0x1c6b43,.3),lamp:new THREE.MeshBasicMaterial({color:0xfff4cc}),glow:new THREE.MeshBasicMaterial({color:0xffcf73}),dark:LM(0x2b2724),velvet:new THREE.MeshPhysicalMaterial({color:0xa50f18,roughness:.95,sheen:1,sheenRoughness:.35,sheenColor:new THREE.Color(0xff8a80),envMap:ENV,envMapIntensity:.6}),glass:GL(0x24405c,.06,.4,{envMapIntensity:1.5}),snow:snowM,wood:plank(0xffffff)};
const COAT=o=>new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.42,metalness:.08,clearcoat:.38,clearcoatRoughness:.05,envMap:ENV,envMapIntensity:.42,...o});
// rounded-section loft: secs=[z,halfW,y0,y1,r]; planar side UVs (z,y) so painted stripes wrap round the nose
function loft(secs,o={}){const N=52,pos=[],uv=[],idx=[],ring=(w,y0,y1,r)=>{const P=[],W2=w-r,H2=(y1-y0)/2-r,cy=(y0+y1)/2;const pts=[];const arc=(cx,cy2,a0)=>{for(let i=0;i<=8;i++){const a=a0+i/8*PI/2;pts.push([cx+Math.cos(a)*r,cy2+Math.sin(a)*r]);}};arc(W2,cy+H2,0);for(let i=1;i<5;i++)pts.push([lerp(W2,-W2,i/5),y1]);arc(-W2,cy+H2,PI/2);for(let i=1;i<5;i++)pts.push([-w,lerp(cy+H2,cy-H2,i/5)]);arc(-W2,cy-H2,PI);for(let i=1;i<5;i++)pts.push([lerp(-W2,W2,i/5),y0]);arc(W2,cy-H2,PI*1.5);for(let i=1;i<5;i++)pts.push([w,lerp(cy-H2,cy+H2,i/5)]);return pts;};
 const Z0=o.z0??secs[0][0],Z1=o.z1??secs[secs.length-1][0],Y0=o.y0??1.2,Y1=o.y1??4.4;let n=0;secs.forEach(([z,w,y0,y1,r],k)=>{const P=ring(w,y0,y1,r);n=P.length;P.push(P[0]);for(const[x,y]of P){pos.push(x,y,z);uv.push((z-Z0)/(Z1-Z0),(y-Y0)/(Y1-Y0));}});n++;
 for(let k=0;k<secs.length-1;k++)for(let i=0;i<n-1;i++){const a=k*n+i,b=a+n;idx.push(a,b,a+1,a+1,b,b+1);}
 for(const e of[0,secs.length-1]){const[z,w,y0,y1]=secs[e],c=pos.length/3;pos.push(0,(y0+y1)/2,z);uv.push((z-Z0)/(Z1-Z0),((y0+y1)/2-Y0)/(Y1-Y0));for(let i=0;i<n-1;i++)e?idx.push(e*n+i,c,e*n+i+1):idx.push(e*n+i,e*n+i+1,c);}
 // winding: make faces point outwards
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));for(let i=0;i<idx.length;i+=3){const a=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=a;}g.setIndex(idx);g.computeVertexNormals();
 {const p=g.attributes.position,nn=g.attributes.normal,m=(secs.length>>1)*n;if(nn.getX(m)*p.getX(m)<0){for(let i=0;i<idx.length;i+=3){const a=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=a;}g.setIndex(idx);g.computeVertexNormals();}
  // weld the seam normals
  for(let k=0;k<secs.length;k++){const a=k*n,b=a+n-1,X=nn.getX(a)+nn.getX(b),Y=nn.getY(a)+nn.getY(b),Z=nn.getZ(a)+nn.getZ(b),l=Math.hypot(X,Y,Z)||1;for(const q of[a,b])g.attributes.normal.setXYZ(q,X/l,Y/l,Z/l);}}
 return g;}
const txt=(s,w,h,o={})=>{const t=ctex(512,Math.round(512*h/w),(x,W2,H2)=>{if(o.bg){x.fillStyle=o.bg;x.beginPath();x.roundRect(4,4,W2-8,H2-8,o.r??18);x.fill();if(o.bd){x.strokeStyle=o.bd;x.lineWidth=10;x.stroke();}}x.fillStyle=o.c||'#fff';x.textAlign='center';x.textBaseline='middle';let f=H2*.8;x.font=`900 ${f}px Mont`;while(x.measureText(s).width>W2*.88){f*=.95;x.font=`900 ${f}px Mont`;}if(o.st){x.strokeStyle=o.st;x.lineWidth=f*.1;x.lineJoin='round';x.strokeText(s,W2/2,H2*.54);}x.fillText(s,W2/2,H2*.54);});return new THREE.MeshLambertMaterial({map:t,transparent:true,alphaTest:.4});};
const sideTxt=(g,mat,w,h,x,y,z)=>{for(const s of[-1,1]){const m=add(g,new THREE.PlaneGeometry(w,h),mat,[s*x,y,z]);m.rotation.y=s*PI/2;m.castShadow=false;}};
// bogie (truck) with wheels
function bogie(g,zc,ax=[-1.25,0,1.25]){const b=new Bld();for(const s of[-1,1]){b.box(.16,.3,3.7,C.black,[s*1.12,1.02,zc]);b.box(.2,.16,1.1,C.iron,[s*1.14,1.24,zc]);for(const a of ax){b.box(.2,.36,.42,C.iron,[s*1.17,.92,zc+a]);b.cyl(.13,.13,.1,C.steel,[s*1.3,.92,zc+a],[0,0,PI/2],14);}for(const a of[-.62,.62]){for(let i=0;i<5;i++)b.tor(.12,.03,C.steel,[s*1.2,.86+i*.075,zc+a],[PI/2,0,0]);}
  b.cyl(.09,.09,.5,C.brass,[s*1.24,1.2,zc+1.5],[PI/2,0,0],12);}b.box(2.1,.3,3.2,C.dark,[0,1.05,zc]);b.done(g);
 g.W=g.W||[];for(const a of ax)for(const s of[-1,1]){const q=new Bld();q.cyl(.5,.5,.14,C.steel,[0,0,0],[0,0,PI/2],28);q.cyl(.36,.36,.17,C.iron,[0,0,0],[0,0,PI/2],22);q.cyl(.12,.12,.22,C.steel,[0,0,0],[0,0,PI/2],12);for(let i=0;i<4;i++)q.box(.19,.07,.5,C.dark,[0,0,0],[i*PI/4,0,0]);const w=q.done(g);w.position.set(s*.8,.96,zc+a);g.W.push(w);}}
const roll=(g,z)=>{g.position.z=z;for(const w of g.W)w.rotation.x=z/.5;};
const snowLump=(g,x0,x1,z0,z1,y,h,seedv,f)=>{const nx=8,nzv=Math.ceil((z1-z0)/.35),ge=new THREE.PlaneGeometry(x1-x0,z1-z0,nx,nzv);ge.rotateX(-PI/2);ge.translate((x0+x1)/2,0,(z0+z1)/2);const p=ge.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),u=Math.min((x-x0)/(x1-x0),(x1-x)/(x1-x0))*2,v=Math.min(z-z0,z1-z)/.5,e=Math.sqrt(cl(u*2.2))*Math.sqrt(cl(v));const w=.75+.25*Math.sin(z*2.1+seedv)+.18*Math.sin(z*4.7+x*3+seedv);p.setXYZ(i,x*(1+(1-e)*.03*Math.sin(z*5)),y+(f?f(x):0)+h*e*w-.03,z);}ge.computeVertexNormals();return add(g,ge,snowM);};
// ---- Blender train kit (blend/trains.py -> trains.bin): geometry + baked AO, painted here
const KHD=[];for(const f of['trains','inside','more']){const b=await (await fetch(`work/kettle/blend/${f}.bin`)).arrayBuffer(),n=new Uint32Array(b,0,1)[0];for(const e of JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))))KHD.push({...e,b,o:4+n});}
C.orangeD=GL(0xd4570f,.3);C.glassN=GL(0x35566e,.08,.3,{envMapIntensity:1.3});C.lampN=new THREE.MeshBasicMaterial({color:0xfff4cc});C.lampY=new THREE.MeshBasicMaterial({color:0xffe2a0});C.lampR=new THREE.MeshBasicMaterial({color:0xff4a30});C.rubber=LM(0x24262c);C.greenC=C.green;C.iron=GL(0x5a5f6a,.55,.45);C.black=GL(0x2a2d35,.45,.25);
Object.assign(C,{woodF:plank(0xc98a52),woodD:GL(0x9a5a2c,.42,0,{map:TX.wood}),mahog:GL(0x7a3416,.3,0,{map:TX.wood}),panel:GL(0x2c7a63,.42,0),panelU:GL(0xf3e3c0,.5,0),leather:GL(0x8f2f22,.38,0),deskT:GL(0x2b3038,.4,.2),cocoa:LM(0x5a2d16),lampG:new THREE.MeshBasicMaterial({color:0x58e07a}),dialW:LM(0xfff8e8),block:GL(0x8b95a4,.42,.5,{map:TX.iron}),blockL:GL(0xaab3c0,.38,.5),rust:GL(0xa8552e,.55,.3),greenE:GL(0x2f8f5a,.32,.1),dteal:LM(0x0f3f46)});
// see-through windows: every pane traces into a real room behind it (far wall, ceiling lamps, floor, a layer of people and seats), so the inside shifts as the camera moves; the glass adds a little sky on top
const ROOMU={lit:{value:1},sky:{value:new THREE.Color(.6,.75,1)}};
const roomMat=o=>new THREE.ShaderMaterial({fog:true,uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),lit:o.lit||ROOMU.lit,sky:ROOMU.sky,b0:{value:new THREE.Vector3(...o.b0)},b1:{value:new THREE.Vector3(...o.b1)},tS:{value:o.side},tE:{value:o.end},tP:{value:o.people||null},tC:{value:o.cur||null},tG:{value:o.eng||null},tint:{value:new THREE.Color(o.tint||0xffffff)}},defines:{...(o.people?{PEOPLE:1}:{}),...(o.eng?{ENGR:1}:{}),NL:(o.lamps||1).toFixed(1),GR:o.people?'.22':'.5'},
 vertexShader:`#include <common>
#include <fog_pars_vertex>
varying vec3 vP,vC,vN,vW;void main(){vP=position;vN=normal;vC=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;vec4 mvPosition=modelViewMatrix*vec4(position,1.);vW=mat3(modelMatrix)*(position-vC);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
 fragmentShader:`#include <common>
#include <fog_pars_fragment>
varying vec3 vP,vC,vN,vW;uniform vec3 b0,b1,sky,tint;uniform float lit;uniform sampler2D tS,tE,tP,tC,tG;
void main(){vec3 d=normalize(vP-vC),p=clamp(vP,b0+.002,b1-.002);d=vec3(abs(d.x)<1e-4?1e-4:d.x,abs(d.y)<1e-4?1e-4:d.y,abs(d.z)<1e-4?1e-4:d.z);vec3 tv=(mix(b0,b1,step(0.,d))-p)/d;float t=min(tv.x,min(tv.y,tv.z));vec3 q=p+d*t,L=b1-b0,u=(q-b0)/L;float s=sign(vP.x);
vec3 qx=(p+d*tv.x-b0)/L,qz=(p+d*tv.z-b0)/L,qy=p+d*tv.y;vec3 cs=texture2D(tS,qx.zy).rgb,ce=texture2D(tE,qz.xy).rgb,c;float fw=fwidth(qy.x*5.),fz=fwidth(qy.z*3.),sl=mix(smoothstep(.02,.05+fw,abs(fract(qy.x*5.)-.5)),.88,clamp(fw*2.5,0.,1.)),cp=mix(step(.5,fract(qy.z*3.)),.5,clamp(fz*2.5,0.,1.));float ph=fract(u.z*NL)-.5;
if(t==tv.y){if(d.y>0.){float r=length(vec2(ph*L.z/NL,(u.x-.5)*L.x));c=vec3(.82,.66,.42)*(.55+.45*sl)*(.6+.9*exp(-r*2.2))+vec3(3.2,2.3,1.1)*smoothstep(.17,.1,r);}else c=vec3(.36,.07,.05)*(.7+.3*cp);}
else c=t==tv.x?cs:ce;
float ed=min(min(u.y,1.-u.y)*L.y,t==tv.x?9.:min(u.x,1.-u.x)*L.x);c*=mix(.55,1.,smoothstep(0.,.35,ed));
#ifdef PEOPLE
for(int i=1;i>=0;i--){float X=i==1?-s*.62:s*.86,k=(X-p.x)/d.x;vec3 h=p+d*k;vec2 w=vec2((h.z-b0.z)/L.z+(i==1?.4375:0.),(h.y-b0.y)/L.y);vec4 a=texture2D(tP,w);if(k>0.&&k<t+.01&&h.z>b0.z&&h.z<b1.z&&w.y<.995&&w.y>.005)c=mix(c,a.rgb*(i==1?.62:1.),a.a);}
{float k=(s*(b1.x-.03)-p.x)/d.x;vec3 h=p+d*max(k,0.);vec4 a=texture2D(tC,vec2((h.z-b0.z)/1.5,(h.y-b0.y)/L.y));if(abs(vN.x)>.5)c=mix(c,a.rgb,a.a);}
#endif
#ifdef ENGR
if(vP.z<0.){float k=(s*.45-p.x)/d.x;vec3 h=vP+d*(s*.45-vP.x)/d.x;c=texture2D(tG,vec2((h.z+6.7)/8.3,(h.y-1.65)/2.3)).rgb*1.25;}
#endif
c*=tint*lit;vec3 wd=normalize(vW),rn=normalize(vN);float f=pow(1.-abs(dot(normalize(vP-vC),rn)),3.);float st=smoothstep(.12,.0,abs(fract((vP.z+vP.x+vP.y*.55)*.62)-.42)-.1)*.5+smoothstep(.03,.0,abs(fract((vP.z+vP.x+vP.y*.55)*.62)-.66)-.02)*.4;
c=mix(c,sky*(1.05+.3*wd.y),clamp(.04+GR*f+.12*st,0.,.75));gl_FragColor=vec4(c,1.);
#include <fog_fragment>
}`});
const shoot=(obj,box,dir,W2,H2)=>{const s=new THREE.Scene(),par=obj.parent,pp=obj.position.clone(),v=obj.visible;s.add(obj);obj.position.set(0,0,0);obj.visible=true;s.add(new THREE.HemisphereLight(0xffe8c8,0x9a7a60,2.6));const l=new THREE.PointLight(0xffd090,14,9,1.3);l.position.set(...(box.l||[0,2.6,.4]));s.add(l);const[a0,a1,y0,y1]=box.r,cm=new THREE.OrthographicCamera(a0,a1,y1,y0,.01,30);if(dir==='z'){cm.position.set(0,0,box.at);cm.lookAt(0,0,box.at-1);}else{cm.position.set(box.at,0,0);cm.lookAt(box.at-1,0,0);cm.left=-a1;cm.right=-a0;cm.updateProjectionMatrix();}
 const rt=new THREE.WebGLRenderTarget(W2,H2,{type:THREE.HalfFloatType,samples:4,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});rt.texture.anisotropy=8;const o=renderer.getRenderTarget();renderer.setRenderTarget(rt);renderer.clear();renderer.render(s,cm);renderer.setRenderTarget(o);par.add(obj);obj.position.copy(pp);obj.visible=v;return rt.texture;};
const INT={lit:{value:.7},tm:{value:0}};   // light inside the coaches, and the time for small body sway
Object.assign(C,{skin:LM(0xffffff),eye:LM(0x1a1210),blush:LM(0xff9aa6),mouth:LM(0x7a1f1f),coatR:LM(0xd3302f),coatB:LM(0x2f62c4),coatG:LM(0x2f9a5c),coatO:LM(0xf08a2a),coatP:LM(0x8a5cc0),coatY:LM(0xf6c12e),coatT:LM(0x24a6a6),navyC:LM(0x223668),hairB:LM(0x6a3a1a),hairK:LM(0x2a1a14),hairO:LM(0xc8642a),hairW:LM(0xe6e2da),giftA:LM(0x3fb4e8),giftB:LM(0x2fa866),velvetR:LM(0xb3202c),carpet:LM(0x6a1a24),runner:LM(0xc9973a),woodW:LM(0xb8692f),brown:LM(0x6a3a20),
 frzW:GL(0xb4daf0,.32,0,{envMapIntensity:.45}),frzL:new THREE.MeshBasicMaterial({color:new THREE.Color(1.25,1.4,1.5)}),wire:GL(0xe8f2fa,.22,.7),frostM:new THREE.MeshStandardMaterial({color:0xf2faff,roughness:.7}),cube:new THREE.MeshPhysicalMaterial({color:0xd4f0ff,roughness:.08,metalness:0,transparent:true,opacity:.8,envMap:ENV,envMapIntensity:1.1,emissive:0x5fb0e0,emissiveIntensity:.14}),peas:GL(0x49b04e,.3,0),tray:GL(0x2f8fe0,.3,0)});C.cube.userData.raw=1;for(const q of['frostM','peas']){C[q].side=THREE.DoubleSide;C[q].userData.raw=1;}
const swayV='#include <begin_vertex>\nfloat sid=floor((position.z+6.)/.75)+step(0.,position.x)*5.;float hh=max(0.,position.y-1.95);transformed.x+=sin(tmI*1.3+sid*1.9)*.035*hh;transformed.z+=sin(tmI*1.7+sid*2.7)*.03*hh;transformed.y+=sin(tmI*2.3+sid)*.006;';
const cutV='varying vec3 vDP;',cutF='if(abs(vDP.x)>1.3&&vDP.y>2.41&&vDP.y<3.57&&abs(vDP.z)<6.){float q=mod(vDP.z+6.,1.5)-.75;if(abs(q)<.55)discard;}if(vDP.z>5.8&&abs(vDP.x)<.4&&abs(vDP.y-3.2)<.4)discard;';
const hook=(m,key,f)=>{const o=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{o&&o.call(m,s,r);f(s);};m.customProgramCacheKey=()=>key;return m;};
const cut=(m,key)=>hook(m,key,s=>{s.vertexShader=cutV+'\n'+s.vertexShader.replace('void main() {','void main() {vDP=position;');s.fragmentShader=cutV+'\n'+s.fragmentShader.replace('void main() {','void main() {'+cutF);});
const INKT=INK(.011),INKC=cut(INK(.022),'inkcut'),INKP=hook(INK(.009),'inksway',s=>{s.uniforms.tmI=INT.tm;s.vertexShader='uniform float tmI;\n'+s.vertexShader.replace('vec3 transformed=position','vec3 transformed=position').replace('#include <project_vertex>',swayV.replace('#include <begin_vertex>\n','')+'\n#include <project_vertex>');});
const SM=new Map(),saloonMat=(n,e)=>{const b=C[n],pax=e.g==='pax',k=n+(pax?1:0);if(b.isMeshBasicMaterial)return b;if(!SM.has(k)){const m=b.clone();m.vertexColors=true;m.userData={raw:1,sf:'in'};m.side=THREE.DoubleSide;SM.set(k,hook(m,'saloon'+(pax?1:0)+(m.isMeshStandardMaterial?1:0),s=>{s.uniforms.litI=INT.lit;s.uniforms.tmI=INT.tm;if(pax)s.vertexShader='uniform float tmI;\n'+s.vertexShader.replace('#include <begin_vertex>',swayV);s.fragmentShader='uniform float litI;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{vec3 V=normalize(vViewPosition);float nv=clamp(dot(normal,V),0.,1.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.84,.6)*litI*(1.15+.8*nv)'+(pax?'*1.45':'')+';}');}));}return SM.get(k);};
// glass: clear face-on, bright at the edges, keeps its reflections; fr = frost creeping up it
const glassMat=(o={})=>{const u={fr:o.fr||{value:0}},m=new THREE.MeshPhysicalMaterial({color:0x0a141a,roughness:.04,metalness:0,envMap:ENV,envMapIntensity:o.env??1.1,transparent:true,depthWrite:false,side:o.side??THREE.FrontSide});m.userData={raw:1,sf:'glass'};m.fogs=1;return hook(m,'glass'+(o.k||0),s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec3 vGP;\n'+s.vertexShader.replace('void main() {','void main() {vGP=position;');
 s.fragmentShader='varying vec3 vGP;uniform float fr;float gh(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}float gn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{float nv=abs(dot(normalize(normal),normalize(vViewPosition)));float ls=dot(outgoingLight,vec3(.3,.5,.2));diffuseColor.a=clamp(${(o.base??.05).toFixed(2)}+${(o.edge??.8).toFixed(2)}*pow(1.-nv,2.4)+smoothstep(.55,1.5,ls)*.85,0.,1.);outgoingLight=mix(outgoingLight,vec3(.72,.92,1.),.8*pow(1.-nv,1.5));
 if(fr>0.){float n=gn(vGP*7.)*.5+gn(vGP*19.)*.3+gn(vGP*47.)*.2,e=smoothstep(.0,.35,fr*2.9-vGP.y-.55+n*.9),c=smoothstep(.42,.62,n+.25*e)*e;float sp=step(.988,gh(floor(vGP*70.)))*e;outgoingLight=mix(outgoingLight,vec3(.9,.97,1.05)*(.82+.3*gn(vGP*60.)),c*.8)+vec3(sp*.7);diffuseColor.a=max(diffuseColor.a,c*(.2+.3*pow(1.-nv,1.5)));}}
#include <opaque_fragment>`);});};
const KM=new Map(),kitMat=(n,ov,e)=>{const m=(typeof ov==='function'?ov(n,e):ov[n])||C[n];if(m.isMeshBasicMaterial||m.isShaderMaterial||m.userData.raw)return m;const key=m.uuid;if(!KM.has(key)){const c=m.clone();c.vertexColors=true;c.userData={kit:1};if(m.userData.cut){c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=()=>'coachcutK';}KM.set(key,c);}return KM.get(key);};
const KG=new Map();function kit(P,t,ov={},uvf){const gs={};KHD.forEach((e,ei)=>{if(e.t!==t)return;if(!KG.has(ei)){const g=new THREE.BufferGeometry(),KBIN=e.b,KB0=e.o,ps=new Float32Array(KBIN.slice(KB0+e.P,KB0+e.P+e.n*12)),nn=new Int8Array(KBIN,KB0+e.N,e.n*3),ao=new Uint8Array(KBIN,KB0+e.A,e.n),N=new Float32Array(e.n*3),col=new Float32Array(e.n*3),uv=new Float32Array(e.n*2);
  for(let i=0;i<e.n;i++){const x=ps[i*3],y=ps[i*3+1],z=ps[i*3+2];N[i*3]=nn[i*3]/127;N[i*3+1]=nn[i*3+1]/127;N[i*3+2]=nn[i*3+2]/127;const a=ao[i]/255,sh=.1+.9*Math.pow(a,1.25),dirt=e.g==='wheel'||['cabin','engine','saloon','freezer','bottle'].includes(e.t)?0:cl((2.0-y)/1.3)*.2*(.6+.4*Math.sin(z*5.3+x)*Math.sin(z*1.7));col[i*3]=sh*(1-dirt*.75);col[i*3+1]=sh*(1-dirt*.85);col[i*3+2]=sh*(1-dirt*.7)+.02;if(uvf){const q=uvf(x,y,z,e.m);uv[i*2]=q[0];uv[i*2+1]=q[1];}}
  g.setAttribute('position',new THREE.BufferAttribute(ps,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(new Uint32Array(KBIN.slice(KB0+e.I,KB0+e.I+e.i*4)),1));KG.set(ei,g);}
  const g=gs[e.g]||(gs[e.g]=G(e.g==='wheel'?null:P)),ge=KG.get(ei),m=add(g,ge,kitMat(e.m,ov,e));m.castShadow=e.t!=='saloon'&&(!!e.ink||e.g!=='main');if(e.ink&&!(ov.lite)){const o=new THREE.Mesh(ge,e.g==='pax'?INKP:e.ink===2?INKT:e.t==='coach'&&e.m==='coach'?INKC:INK1);g.add(o);}});return gs;}
const kitWheels=(g,w,axles)=>{g.W=g.W||[];for(const z of axles)for(const s of[-1,1]){const o=G(g,[s*.8,.96,z]),c=w.clone();if(s>0)c.rotation.y=PI;o.add(c);g.W.push(o);}};
const streaks=(x,w,h,n,c,a)=>{for(let i=0;i<n;i++){const X=rnd()*w,y0=rnd()*h*.6,l=R(.1,.5)*h,g=x.createLinearGradient(0,y0,0,y0+l);g.addColorStop(0,`rgba(${c},${a*rnd()})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(X,y0,R(2,9),l);}};
const WIN={her:new THREE.MeshBasicMaterial(),his:new THREE.MeshBasicMaterial()};   // stand-ins, swapped for see-through rooms once the insides exist
// ---- HER locomotive: rounded streamliner, orange over navy, cream lightning band
const HL=G(YD);{const g=HL;const T=ctex(4096,1024,(x,w,h)=>{const Y=y=>h*(1-(y-1.2)/3.2),X=z=>(z+7.2)/14.4*w;x.fillStyle='#ef6a1a';x.fillRect(0,0,w,h);x.fillStyle='#fff0d2';x.fillRect(0,0,w,Y(3.72));x.fillStyle='#1d2f5c';x.fillRect(0,Y(1.95),w,h);x.fillStyle='#fff0d2';x.fillRect(0,Y(2.42),w,Y(2.2)-Y(2.42));x.fillRect(0,Y(2.1),w,Y(2.03)-Y(2.1));x.fillStyle='#ffc61a';x.fillRect(0,Y(3.76),w,Y(3.7)-Y(3.76));
   streaks(x,w,h,130,'70,28,10',.22);streaks(x,w,h,60,'255,240,220',.16);
   const gr=x.createLinearGradient(0,Y(1.6),0,h);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(240,246,255,.55)');x.fillStyle=gr;x.fillRect(0,Y(1.6),w,h);});
  const bm=COAT({map:T});
  const K=kit(g,'her',{paint:bm,glow:WIN.her,glass:WIN.her},(x,y,z)=>[(z+7.2)/14.4,(y-1.2)/3.2]);kitWheels(g,K.wheel,[-5.85,-4.6,-3.35,2.35,3.6,4.85]);
  sideTxt(g,txt('8',1.0,1.1,{c:'#1d2f5c',st:'#fff0d2'}),1.0,1.1,1.492,3.0,-.15);for(const s of[-1,1]){const nb=add(g,new THREE.PlaneGeometry(.3,.17),txt('8',.3,.17,{c:'#1d2f5c'}),[s*1.14,3.09,6.235]);nb.rotation.y=s*.5;}
  
  g.snow=G(g);snowLump(g.snow,-1.0,1.0,-7,-3.4+.0,4.33,.16,1);snowLump(g.snow,-.8,.8,.2,3.0,4.33,.17,3);snowLump(g.snow,-.8,.8,5.15,6.2,3.24,.13,5);
  g.EXH=[[0,4.75,-2.2],[0,4.75,-.9]];}
// ---- HIS locomotive: boxy hood unit, teal with white chevrons and yellow handrails
const NL=G(YD);NL.position.x=TB;let NHOOD;{const g=NL;const T=ctex(1024,256,(x,w,h)=>{x.fillStyle='#12939b';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.fillRect(0,h*.66,w,h*.12);x.fillStyle='#ffc61a';x.fillRect(0,h*.8,w,h*.045);streaks(x,w,h,90,'3,50,56',.3);streaks(x,w,h,40,'235,250,250',.18);});
  const T2=ctex(512,512,(x,w,h)=>{x.fillStyle='#12939b';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.fillRect(0,h*.78,w,h*.09);x.fillStyle='#ffc61a';x.fillRect(0,h*.89,w,h*.035);streaks(x,w,h,50,'3,50,56',.28);});
  const m1=COAT({map:T}),m2=COAT({map:T2});
  const K=kit(g,'his',{paint:m1,cab:m2,glassN:WIN.his},(x,y,z,m)=>m==='cab'?(z>4.02&&y<3.15?[(z-4)/2.25,(y-1.7)/1.4]:[(z-1.5)/2.6,(y-1.68)/2.82]):[(z+6.7)/8.3,(y-1.7)/2.22]);kitWheels(g,K.wheel,[-5.85,-4.6,-3.35,2.65,3.9,5.15]);const H=K.hood;NHOOD=H;g.rail=K.rail;
  // stop lever panel on both sides of the hood
  const p=new Bld();for(const s of[1]){p.box(.12,.95,.9,C.steel,[1.05,2.72,-.6]);p.box(.14,.82,.77,C.black,[1.06,2.72,-.6]);p.cyl(.09,.09,.12,new THREE.MeshBasicMaterial({color:0xff4a30}),[1.13,3.0,-.36],[0,0,PI/2]);p.cyl(.07,.07,.12,C.brass,[1.13,2.72,-.6],[0,0,PI/2]);}p.done(H);
  const st=add(H,new THREE.PlaneGeometry(.62,.2),txt('STOP',.62,.2,{bg:'#d4261e',c:'#fff',r:8}),[1.14,2.45,-.6]);st.rotation.y=PI/2;
  const lv=new Bld();lv.cyl(.035,.035,.6,C.steel,[0,.3,0]);lv.sph(.1,C.red,[0,.62,0]);g.lever=lv.done(H);g.lever.position.set(1.2,2.72,-.6);
  sideTxt(g,txt('21',1.15,.75,{c:'#fff',st:'#0a4a50'}),1.15,.75,1.53,2.45,2.8);const nb=add(g,new THREE.PlaneGeometry(.7,.42),txt('21',.7,.42,{bg:'#fff',c:'#0a4a50',bd:'#0a4a50'}),[0,1.98,6.29]);
  
  g.snow=G(g);snowLump(g.snow,-1,1,-3.0,-1.4,3.9,.15,1);snowLump(g.snow,-1,1,-.4,1.5,3.9,.15,2);snowLump(g.snow,-1.4,1.4,1.7,3.1,4.48,.16,4);snowLump(g.snow,-.95,.95,4.15,6.1,3.08,.15,6);snowLump(g.snow,-1.46,-1.02,-6.8,1.4,1.68,.1,2);
  g.ice=G(g);g.EXH=[[0,4.4,-.9]];}
// icicles hang from the deck edge and the cab roof (night on)
const ICE=GL(0xbfe8ff,.08,.05,{transparent:true,opacity:.88,envMapIntensity:1.5,emissive:0x3f8fc0,emissiveIntensity:.22});
{const b=new Bld();for(const s of[-1,1]){for(let i=0;i<60;i++){const l=R(.12,.55);if(s>0&&Math.abs(-6.9+i*.232+.6)<.62)continue;b.a(new THREE.ConeGeometry(R(.025,.05),l,7),ICE,[s*1.55,1.47-l/2,-6.9+i*.232],[PI,0,0]);}for(let i=0;i<14;i++){const l=R(.12,.42);b.a(new THREE.ConeGeometry(R(.025,.045),l,7),ICE,[s*1.5,4.3-l/2,1.75+i*.165],[PI,0,0]);}for(let i=0;i<34;i++){const l=R(.08,.3);b.a(new THREE.ConeGeometry(R(.02,.04),l,7),ICE,[s*1.02,3.8-l/2,-6.5+i*.235],[PI,0,0]);}}b.done(NL.ice,null);}
// frost creeping up his cab windows (alphaTest falls as it grows)
const frostT=ctex(640,640,(x,w,h)=>{const N=192,at2=new Int32Array(N*N).fill(-1),pts=[],s0=seed;seed=4242;const put=(i,j,p)=>{at2[j*N+i]=pts.length;pts.push([i,j,p]);};for(let i=0;i<N;i+=5)put(i,N-1,-1);for(let j=N-1;j>N*.3;j-=9){put(0,j,-1);put(N-1,j,-1);}
 let top=N-1;const D8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];for(let n=0,tries=0;n<8200&&tries<60000;tries++){let i=Math.floor(rnd()*N),j=Math.floor(R(Math.max(1,top-22),N-2)),hit=-1;if(at2[j*N+i]>=0)continue;for(let q=0;q<700;q++){for(const[a,b]of D8){const X=i+a,Y=j+b;if(X>=0&&Y>=0&&X<N&&Y<N&&at2[Y*N+X]>=0){hit=at2[Y*N+X];break;}}if(hit>=0)break;const d=D8[Math.floor(rnd()*4)];i=cl(i+d[0],0,N-1);j=cl(j+d[1],1,N-1);if(j<top-34)break;}if(hit>=0&&at2[j*N+i]<0){put(i,j,hit);n++;if(j<top)top=j;if(top<6)top=6;}}
 const im=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=1-j/h,e=Math.min(i/w,1-i/w)*2,n=.5+.2*Math.sin(i*.02+Math.sin(j*.015)*2)+.15*Math.sin(j*.04+i*.013),a=cl(1.02-v*2.1-.25*e-.25*n),q=(j*w+i)*4;im.data[q]=168+40*n;im.data[q+1]=208+26*n;im.data[q+2]=246;im.data[q+3]=a*255;}x.putImageData(im,0,0);
 const S=w/N,kid=new Float32Array(pts.length);for(let q=pts.length-1;q>=0;q--){const p=pts[q][2];if(p>=0)kid[p]+=kid[q]+1;}x.lineCap='round';for(let pass=0;pass<2;pass++)for(let q=pts.length-1;q>=0;q--){const[a,b,p]=pts[q];if(p<0)continue;const[c,d]=pts[p],u=q/pts.length;x.globalAlpha=lerp(1,.34,u);x.strokeStyle=pass?'#ffffff':'#8fc6ee';x.lineWidth=(pass?1.5:3.4)+Math.min(4,Math.sqrt(kid[q])*.28);x.beginPath();x.moveTo((a+.5)*S,(b+.5)*S+(pass?0:1.2));x.lineTo((c+.5)*S,(d+.5)*S+(pass?0:1.2));x.stroke();}x.globalAlpha=1;seed=s0;});
const FROST=[];for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.78,.8),new THREE.MeshLambertMaterial({map:frostT,alphaTest:1,alphaToCoverage:true,emissive:0xcfe6ff,emissiveMap:frostT,emissiveIntensity:.5}));m.position.set(s*1.57,3.62,2.8);m.rotation.y=s*PI/2;NL.add(m);FROST.push(m);}for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.55,.62),FROST[0].material);m.position.set(s*.82,3.72,4.13);NL.add(m);}
const frost=u=>{FROST.forEach(m=>{m.material.alphaTest=lerp(1.0,.24,cl(u));});};
// ---- drain valve under his engine (+x side), and the water
const VX=1.42,VY=.92,VZ=-.6;const VLV=G(NL,[VX,VY,VZ]);{const b=new Bld();b.cyl(.27,.27,.2,C.brass,[0,0,0],[0,0,PI/2],6);b.cyl(.19,.21,.14,C.steel,[.14,0,0],[0,0,PI/2],24);b.box(.08,.76,.86,C.iron,[-.05,0,0]);for(const[y,z]of[[.29,.34],[-.29,.34],[.29,-.34],[-.29,-.34]])b.cyl(.05,.05,.08,C.steel,[.03,y,z],[0,0,PI/2],6);for(const s of[-1,1]){b.a(new THREE.TorusGeometry(.42,.055,8,20,PI/2),C.copper,[-.02,.0,s*.42],[0,s>0?-PI/2:PI/2,0]);b.cyl(.055,.055,.9,C.copper,[-.02,.42,s*.88],[PI/2,0,0],10);}b.done(VLV);
 const c=new Bld();c.cyl(.13,.13,.14,C.red,[0,0,0],[0,0,PI/2],22);c.cyl(.06,.06,.2,C.brass,[0,0,0],[0,0,PI/2],12);VLV.cap=c.done(VLV);const lb=add(VLV,new THREE.PlaneGeometry(.62,.17),txt('DRAIN',.62,.17,{bg:'#fff0d2',c:'#3a2414',bd:'#3a2414',r:8}),[.17,.40,0]);lb.rotation.y=PI/2;lb.receiveShadow=false;}
const flowT=ctex(256,256,(x,w,h)=>{x.fillStyle='#9fdcf7';x.fillRect(0,0,w,h);for(let i=0;i<90;i++){x.strokeStyle=['rgba(255,255,255,.85)','rgba(80,170,220,.55)','rgba(225,246,255,.8)'][i%3];x.lineWidth=R(3,9);const y=rnd()*h,a=rnd()*w;x.beginPath();x.moveTo(a,y);x.bezierCurveTo(a+40,y+R(-6,6),a+70,y+R(-6,6),a+R(60,150),y);x.stroke();}},[2,1]);
const jetM=new THREE.MeshStandardMaterial({color:0xffffff,map:flowT,roughness:.12,metalness:0,envMap:ENV,envMapIntensity:.9,transparent:true,opacity:.93,emissive:0x2f7fae,emissiveIntensity:.25});
// jet: parabola from the valve outwards (+x), radius swells, rebuilt from fixed curve; length is revealed with drawRange
const JV=[3.6,1.0];const jetP=s=>[VX+.16+JV[0]*s,VY+JV[1]*s-4.9*s*s,VZ+.25*s];const JT=.56;
const JET=(()=>{const n=40,m=18,pos=[],uv=[],idx=[];for(let i=0;i<=n;i++){const s=i/n*JT,p=jetP(s),r=.12+.34*(i/n)**1.2,q=jetP(s+.01),tx=q[0]-p[0],ty=q[1]-p[1],l=Math.hypot(tx,ty);const nx=-ty/l,ny=tx/l;for(let j=0;j<=m;j++){const a=j/m*2*PI,rr2=r*(1+.12*Math.sin(a*5+i*.4));pos.push(p[0]+nx*Math.cos(a)*rr2,p[1]+ny*Math.cos(a)*rr2,p[2]+Math.sin(a)*rr2*1.15);uv.push(i/n*1.4,j/m);if(i<n&&j<m){const A=i*(m+1)+j,B=A+m+1;idx.push(A,A+1,B,A+1,B+1,B);}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const me=new THREE.Mesh(g,jetM);me.castShadow=true;me.frustumCulled=false;me.n=idx.length;me.seg=m*6;NL.add(me);return me;})();jetM.side=THREE.DoubleSide;
const PUD=(()=>{const n=64,g=new THREE.CircleGeometry(1,n),p=g.attributes.position;for(let i=1;i<p.count;i++){const a=(i-1)/n*2*PI,r=1+.13*Math.sin(a*3+1)+.09*Math.sin(a*7)+.05*Math.sin(a*11+2);p.setXY(i,Math.cos(a)*r,Math.sin(a)*r);}g.rotateX(-PI/2);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xffffff,map:ctex(512,512,(x,w,h)=>{const g=x.createRadialGradient(256,256,20,256,256,262);g.addColorStop(0,'#e6f7ff');g.addColorStop(.25,'#86cdf0');g.addColorStop(.8,'#4fa8dc');g.addColorStop(.93,'#a6dcf6');g.addColorStop(1,'#f4fcff');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<13;i++){x.strokeStyle=`rgba(255,255,255,${.75-i*.045})`;x.lineWidth=R(2,6);x.beginPath();for(let q=0;q<=60;q++){const a=q/60*2*PI,r2=30+i*17+5*Math.sin(a*5+i)+3*Math.sin(a*9-i);x.lineTo(256+Math.cos(a)*r2,256+Math.sin(a)*r2);}x.stroke();}}),roughness:.5,metalness:0,envMap:ENV,envMapIntensity:.45,transparent:true,opacity:.95}));m.receiveShadow=true;NL.add(m);return m;})();
const DROPS=(()=>{const m=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.032,1),new THREE.MeshStandardMaterial({color:0xc4ecff,roughness:.1,envMap:ENV,envMapIntensity:1.2,emissive:0x5fb4e4,emissiveIntensity:.3}),150);m.frustumCulled=false;NL.add(m);m.r=Array.from({length:150},()=>[rnd(),rnd(),rnd(),rnd(),rnd()]);return m;})();
function water(t,t0,t1=1e9){const on=t>t0&&t<t1+.6;VLV.cap.visible=true;const pf=cl((t-t0)*2.2);VLV.cap.position.set(.24+3.4*pf*1.2,.0+1.3*pf-2.4*pf*pf*1.0,-.5*pf);VLV.cap.rotation.z=pf*9;if(t<=t0){VLV.cap.position.set(.24,0,0);VLV.cap.rotation.z=0;}if(pf>=1)VLV.cap.visible=false;
 JET.visible=on;DROPS.visible=on;PUD.visible=t>t0+.4;if(on){const a=cl((t-t0)/.42);const seg=Math.floor(a*40);JET.geometry.setDrawRange(0,seg*JET.seg);flowT.offset.x=-t*2.6;const M=new THREE.Matrix4();DROPS.r.forEach((r,i)=>{const s0=r[0]*JT,u=fr(t*1.7+r[1]),p=jetP(s0),k3=u*.55;let x,y,z,s=.5+r[2]*1.3;if(i<70){x=p[0]+(r[3]-.3)*k3*1.6;y=p[1]+(r[4]-.1)*k3*2-4.9*k3*k3;z=p[2]+(r[2]-.5)*k3*2.4;}else{const e=jetP(JT);const an=r[3]*6.28,v=1+r[4]*2.2;x=e[0]+Math.cos(an)*v*k3*.9;z=e[2]+Math.sin(an)*v*k3;y=.22+(1.6+2*r[0])*k3*1.3-6*k3*k3;}if(s0/JT>a||y<.1)s=0;M.makeScale(s,s*1.7,s);M.setPosition(x,y,z);DROPS.setMatrixAt(i,M);});DROPS.instanceMatrix.needsUpdate=true;}
 const e=jetP(JT),q=1.0+1.5*Math.sqrt(cl((t-t0-.4)/9));PUD.position.set(e[0]+.35,.33,e[2]);PUD.scale.set(q*1.15*cl((t-t0-.4)*2.5),1,q*1.5*cl((t-t0-.4)*2.5));}
// frozen waterfall left behind
const FALL=G(NL);{const b=new Bld(),ic=ICE,ic2=new THREE.MeshPhysicalMaterial({color:0xe2f6ff,roughness:.07,metalness:0,transmission:.6,ior:1.31,thickness:.25,attenuationColor:new THREE.Color(0x7fd0f4),attenuationDistance:2.2,clearcoat:1,clearcoatRoughness:.03,envMap:ENV,envMapIntensity:1.2,emissive:0x5fb8e8,emissiveIntensity:.42}),wh=GL(0xeaf7ff,.25,0);const s0=seed;seed=5151;for(let i=0;i<54;i++){const z=VZ+R(-1.7,1.7),h=R(.5,1.35)*(1-.25*Math.abs(z-VZ)/1.7),x=1.6+R(0,.5)+.35*Math.cos((z-VZ));b.a(new THREE.ConeGeometry(R(.07,.17),h,9),i%3?ic2:ic,[x,1.5-h/2,z],[PI,0,0]);b.sph(.17,i%3?ic2:ic,[x,1.5+R(-.03,.05),z],[1,.55,1]);}
 for(let i=0;i<26;i++){const z=VZ+R(-1.8,1.8);b.a(new THREE.ConeGeometry(R(.12,.28),R(.5,1.1),9),i%2?ic2:ic,[1.75+R(0,1.0),.5,z]);}for(let i=0;i<44;i++){const a=R(0,6.28),r=R(0,1.9);b.sph(R(.22,.5),i%4?ic2:wh,[2.5+Math.cos(a)*r*.8,.18,VZ+Math.sin(a)*r*1.15],[1.2,.42,1.2]);}for(let i=0;i<18;i++)b.cyl(R(.05,.1),R(.08,.15),1.35,ic2,[1.62+R(0,.35),.85,VZ+R(-1.2,1.2)],[R(-.06,.06),0,R(-.12,.02)],8);seed=s0;const iki=INK(.008);iki.color.set(0x5fa3d2);b.done(FALL,iki);}
const ICP=G(NL);for(const[x,z,a,b2]of[[2.9,VZ,2.1,2.7],[4.3,5.4,1.5,2.0],[4.9,-5.2,1.7,1.4],[-3.4,4.6,1.0,2.2]]){const m=new THREE.Mesh(PUD.geometry,new THREE.MeshPhysicalMaterial({color:0xa9dcf4,roughness:.3,metalness:0,clearcoat:1,clearcoatRoughness:.02,envMap:ENV,envMapIntensity:1.1,map:ctex(512,512,(c,w,h)=>{const g=c.createRadialGradient(256,256,60,256,256,258);g.addColorStop(0,'#8fcfee');g.addColorStop(.75,'#c2e8f8');g.addColorStop(1,'#ffffff');c.fillStyle=g;c.fillRect(0,0,w,h);c.lineCap='round';for(let i=0;i<13;i++){let X=R(90,420),Y=R(90,420),a2=R(0,6.28);c.strokeStyle='rgba(255,255,255,.85)';for(let q=0;q<6;q++){c.lineWidth=5-q*.7;c.beginPath();c.moveTo(X,Y);a2+=R(-.6,.6);X+=Math.cos(a2)*34;Y+=Math.sin(a2)*34;c.lineTo(X,Y);c.stroke();}}})}));m.position.set(x,.325,z);m.scale.set(a,1,b2);m.receiveShadow=true;ICP.add(m);}
// ---- cutaway: the hood side is gone, engine block with blue water pipes
const ENG=G(NL);kit(ENG,'engine',{},(x,y,z)=>[z*.5,y*.5]);
const pipeM=new THREE.MeshStandardMaterial({color:0x8fdcff,map:flowT.clone(),roughness:.1,envMap:ENV,envMapIntensity:.7,emissive:0x1f8fe0,emissiveIntensity:.45});pipeM.map.repeat.set(9,1);pipeM.map.needsUpdate=true;
const tube=(pts,r,mat,P)=>{const c=new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(...q)),false,'catmullrom',.12);const g=new THREE.TubeGeometry(c,160,r,14);const m=add(P,g,mat);P.add(new THREE.Mesh(g,INK(.016)));return m;};
tube([[.35,3.45,-5.5],[.62,3.45,-5.0],[.62,3.45,-.5],[.62,3.3,.2],[.62,2.5,.75],[.55,1.95,.4],[.62,1.9,-.4]],.1,pipeM,ENG);tube([[.62,1.9,-.4],[.62,1.98,-4.8],[.45,2.15,-5.5]],.1,pipeM,ENG);for(let i=0;i<5;i++){const z=-4.1+i*.9;tube([[.62,3.42,z+.3],[.6,3.15,z+.34],[.5,2.75,z+.36]],.055,pipeM,ENG);}
const TANKW=add(ENG,new THREE.BoxGeometry(1.1,1.62,1.02),new THREE.MeshStandardMaterial({color:0x5fc4f2,roughness:.08,envMap:ENV,transparent:true,opacity:.85,emissive:0x1f7fc0,emissiveIntensity:.35}),[0,2.83,-5.85]);const tankLevel=f=>{TANKW.scale.y=Math.max(.02,f);TANKW.position.y=2.02+.81*f;};
// ice splitting the iron block
const CRK=G(ENG,[.045,0,0]);const CRS=[];{const cm=new THREE.MeshBasicMaterial({color:0x0c1a26}),im=new THREE.MeshBasicMaterial({color:0xc9f2ff});const mk=(pts,w)=>{for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]);const g=G(CRK,[.41,(a[1]+b[1])/2,(a[0]+b[0])/2]);const q=add(g,new THREE.BoxGeometry(.05,w,l+.02),cm);const q2=add(g,new THREE.BoxGeometry(.07,w*.5,l+.02),im);g.rotation.x=-an;CRS.push(g);}};mk([[-2.85,2.8],[-2.7,2.62],[-2.78,2.48],[-2.55,2.32],[-2.62,2.15],[-2.42,1.98],[-2.5,1.86]],.09);mk([[-2.78,2.48],[-3.0,2.38],[-3.05,2.22],[-3.25,2.12]],.06);mk([[-2.55,2.32],[-2.3,2.42],[-2.2,2.58],[-2.0,2.62]],.06);mk([[-2.62,2.15],[-2.85,2.02],[-2.9,1.9]],.05);
 CRK.ice=[];const s0=seed;seed=99;for(let i=0;i<16;i++){const m=add(CRK,new THREE.IcosahedronGeometry(R(.07,.15),0),ICE,[.45,lerp(2.75,1.92,i/15),lerp(-2.8,-2.48,i/15)+R(-.06,.06)]);m.rotation.set(R(0,6),R(0,6),0);CRK.ice.push(m);}seed=s0;}
const crack=u=>{CRK.visible=u>0;CRS.forEach((g,i)=>g.visible=u*CRS.length>i);CRK.ice.forEach((m,i)=>m.scale.setScalar(Math.max(.001,cl(u*2.2-.6-i*.04)*1.1)));};
// ---- big dial (water temperature)
function dial(P,p,ry,s=1){const g=G(P,p);g.rotation.y=ry;g.scale.setScalar(s);const f=ctex(512,512,(x,w,h)=>{x.fillStyle='#fffaf0';x.beginPath();x.arc(256,256,256,0,7);x.fill();const seg=(a,b,c)=>{x.strokeStyle=c;x.lineWidth=44;x.beginPath();x.arc(256,256,190,a,b);x.stroke();};const A0=PI*.8,A1=PI*2.2;seg(A0,A0+.28*(A1-A0),'#2f9be8');seg(A0+.28*(A1-A0),A0+.62*(A1-A0),'#ffd24a');seg(A0+.62*(A1-A0),A1,'#f0561e');x.strokeStyle='#2a1c14';x.lineWidth=7;for(let i=0;i<=20;i++){const a=A0+i/20*(A1-A0),r=i%5?208:180;x.beginPath();x.moveTo(256+Math.cos(a)*r,256+Math.sin(a)*r);x.lineTo(256+Math.cos(a)*232,256+Math.sin(a)*232);x.stroke();}x.fillStyle='#2a1c14';x.textAlign='center';x.font='900 46px Mont';x.fillText('WATER',256,382);x.font='900 40px Mont';x.fillStyle='#1f7fc8';x.fillText('ICE',150,330);x.fillStyle='#d8431a';x.fillText('HOT',366,330);});
 const b=new Bld();b.cyl(1,1,.18,C.brass,[0,0,-.06],[PI/2,0,0],44);b.tor(.98,.085,C.brass,[0,0,.04]);b.done(g);const m=new THREE.Mesh(new THREE.CircleGeometry(.93,48),new THREE.MeshLambertMaterial({map:f,emissive:0xffffff,emissiveMap:f,emissiveIntensity:.25}));m.position.z=.045;g.add(m);const n=new Bld();n.a(new THREE.ConeGeometry(.055,.74,4),C.red,[0,.32,0]);n.cyl(.09,.09,.06,C.black,[0,0,0],[PI/2,0,0],20);g.nd=n.done(g,null);g.nd.position.z=.09;g.set=v=>{g.nd.rotation.z=lerp(PI*.7,-PI*.7,v);};return g;}
const DIN=dial(NL,[1.25,3.05,-.2],PI/2,.62),DIH=dial(HL,[-1.62,2.75,-.15],-PI/2,.62);
// ---- Christmas coaches
// garlands and wreaths are pine tufts, never a string of balls (overlapping ink hulls made black rings)
C.gar=LM(0x1d7a3c,{emissive:0x0a2a14});C.gar2=LM(0x35a052,{emissive:0x0c3018});{const sp=Bld.prototype.sph,dn=Bld.prototype.done,tf=new THREE.ConeGeometry(.3,1.5,4).translate(0,.6,0),h=i=>{const v=Math.sin(i*91.7)*43758.5;return v-Math.floor(v);};let n=0;
 Bld.prototype.sph=function(r,mat,p,sc){if(mat!==C.gar)return sp.call(this,r,mat,p,sc);const w=r*1.45;for(let i=0;i<13;i++){n++;const a=h(n)*6.283,c=h(n+.31)*2-1,q=Math.acos(c);this.a(tf,i%3?C.gar:C.gar2,p,[q*Math.cos(a),a,q*Math.sin(a)],[w,w*(.85+.4*h(n+.7)),w]);}return this;};
 Bld.prototype.done=function(P,ink,no=[]){return dn.call(this,P,ink===undefined?INK1:ink,[...no,C.gar,C.gar2]);};}
const COACH=[];{const T=ctex(2048,512,(x,w,h)=>{x.fillStyle='#b3201c';x.fillRect(0,0,w,h);x.fillStyle='#fff0d2';x.fillRect(0,0,w,h*.1);x.fillStyle='#1c6b43';x.fillRect(0,h*.78,w,h*.22);x.fillStyle='#f2c230';x.fillRect(0,h*.755,w,10);x.fillRect(0,h*.1,w,8);const n=8,ww=w/n;for(let i=0;i<n;i++){const X=i*ww+34;x.fillStyle='#f2c230';x.beginPath();x.roundRect(X-10,h*.2-10,ww-48,h*.4+20,22);x.fill();const g=x.createLinearGradient(0,h*.2,0,h*.6);g.addColorStop(0,'#ffe9a8');g.addColorStop(1,'#ffb84a');x.fillStyle=g;x.beginPath();x.roundRect(X,h*.2,ww-68,h*.4,16);x.fill();x.fillStyle=['#7a3a1a','#5a2a4a','#2a4a3a'][i%3];const cx=X+(ww-68)/2;x.beginPath();x.arc(cx-26,h*.44,24,0,7);x.fill();x.beginPath();x.roundRect(cx-60,h*.5,70,h*.1,18);x.fill();if(i%2){x.beginPath();x.arc(cx+40,h*.47,19,0,7);x.fill();x.beginPath();x.roundRect(cx+16,h*.53,50,h*.07,14);x.fill();}x.fillStyle='#b3201c';x.beginPath();x.moveTo(X,h*.2);x.quadraticCurveTo(X+20,h*.36,X,h*.46);x.fill();x.beginPath();x.moveTo(X+ww-68,h*.2);x.quadraticCurveTo(X+ww-88,h*.36,X+ww-68,h*.46);x.fill();}});
 const cm=COAT({clearcoat:.15,envMapIntensity:.28,map:T});cut(cm,'coachcut');cm.userData.cut=1;const BC=[0xff3b30,0xffd23a,0x3fd36a,0x3fa9ff,0xff7ad0].map(c=>new THREE.MeshBasicMaterial({color:c}));C.bulbs=BC;
 for(let k=0;k<4;k++){const g=G(YD);kit(g,'saloon',k<2?saloonMat:Object.assign((n,e)=>saloonMat(n,e),{lite:1}));const K=kit(g,'coach',{coach:cm,coachR:C.cream},(x,y,z)=>[(z+6)/12,(y-1.25)/2.9]);if(k===0&&K.endF)K.endF.visible=false;kitWheels(g,K.wheel,[-4.85,-3.15,3.15,4.85]);const b=new Bld();for(const z of[-6.3,6.3]){const e=Math.sign(z);if(!(k===0&&e>0))continue;for(const q of[-1,1])b.box(.225,2.5,.12,C.green,[q*.5125,2.55,z-.27]);b.box(.8,1.5,.12,C.green,[0,2.05,z-.27]);b.box(.8,.2,.12,C.green,[0,3.7,z-.27]);b.box(1.4,.12,.16,C.brass,[0,3.84,z-.27]);for(const q of[-.68,.68])b.box(.1,2.6,.16,C.brass,[q,2.55,z-.27]);b.box(.06,.8,.2,C.green,[0,3.2,z-.26]);b.box(.8,.06,.2,C.green,[0,3.2,z-.26]);for(let i=0;i<26;i++){const a=i/26*2*PI;b.sph(.11,C.gar||(C.gar=LM(0x1f7a3e)),[Math.cos(a)*.42,2.2+Math.sin(a)*.42,z-.12]);if(i%4===0)b.sph(.065,C.bulbs[(i/4|0)%5],[Math.cos(a)*.42,2.2+Math.sin(a)*.42,z+.0]);}for(const q of[-1,1])b.a(new THREE.ConeGeometry(.15,.34,4),C.velvet,[q*.17,1.78,z],[0,0,q*PI/2]);b.sph(.09,C.red,[0,1.78,z+.04]);
    for(let i=0;i<46;i++){const u=i/45,L=8.2,q=u*L;let x,y;if(q<2.4){x=-1.36;y=1.5+q;}else if(q<5.8){const a=PI-(q-2.4)/3.4*PI;x=Math.cos(a)*1.36;y=3.9-.0+Math.sin(a)*.22;}else{x=1.36;y=3.9-(q-5.8);}b.sph(.09,C.gar,[x,y,z-.24]);if(i%3===1)b.sph(.075,C.bulbs[(i/3|0)%5],[x*.97,y,z-.13]);}for(const q of[-1,1]){b.cyl(.16,.16,.14,C.brass,[q*1.02,1.72,z-.22],[PI/2,0,0],20);b.cyl(.11,.11,.18,C.red,[q*1.02,1.72,z-.22],[PI/2,0,0],20);}}
  for(const s of[-1,1]){for(let i=0;i<96;i++){const u=i/96,z=-5.9+u*11.8,y=3.78-.2*Math.abs(Math.sin(u*PI*8));b.sph(.085,C.gar||(C.gar=LM(0x1f7a3e)),[s*1.5,y,z],[.9,1,1]);if(i%6===3)b.sph(.08,BC[(i/6|0)%5],[s*1.6,y-.05,z]);}for(const z of[-3,3]){for(let i=0;i<18;i++){const a=i/18*2*PI;b.sph(.095,C.gar,[s*1.47,2.05+Math.cos(a)*.3,z*.5+Math.sin(a)*.3]);}b.box(.1,.16,.26,C.velvet,[s*1.52,1.72,z*.5]);}}
  b.done(g,INK1,BC);snowLump(g,-1.05,1.05,-5.8,5.8,4.12,.2,k);COACH.push(g);}}
// wreath + bulbs on her nose for the finale
const WRE=G(HL);{const b=new Bld();for(let i=0;i<30;i++){const a=i/30*2*PI;b.sph(R(.09,.13),C.gar,[Math.cos(a)*.52,2.72+Math.sin(a)*.52,7.02-.1*Math.abs(Math.cos(a))]);if(i%4===0)b.sph(.07,C.red,[Math.cos(a)*.52,2.72+Math.sin(a)*.52,7.16]);}for(const s of[-1,1]){b.a(new THREE.ConeGeometry(.17,.38,4),C.velvet,[s*.2,2.16,7.2],[0,0,s*PI/2]);b.box(.1,.42,.05,C.velvet,[s*.1,1.92,7.2],[0,0,s*.25]);for(let i=0;i<70;i++){const z=-6.8+i*.155,y=3.72-.16*Math.abs(Math.sin(i*.32));if(z>1.4&&z<4.1)continue;b.sph(.075,C.gar,[s*1.5,y,z]);if(i%5===2)b.sph(.075,C.bulbs[(i/5|0)%5],[s*1.59,y-.04,z]);}}b.sph(.11,C.red,[0,2.16,7.24]);b.done(WRE,INK1,C.bulbs);}
// ---- depot (brick), platform, clock, tree, lamps, water tower, cabins
const winT=ctex(128,128,(x,w,h)=>{x.fillStyle='#fff8e8';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,10,0,118);g.addColorStop(0,'#ffe9a8');g.addColorStop(1,'#ffb347');x.fillStyle=g;x.fillRect(12,12,104,104);x.fillStyle='rgba(160,70,20,.5)';x.beginPath();x.arc(44,84,16,0,7);x.fill();x.fillRect(26,96,40,20);x.fillStyle='#fff8e8';x.fillRect(60,8,8,112);x.fillRect(8,60,112,8);});
const winM=new THREE.MeshBasicMaterial({map:winT});let CLK;const LAMPS=[];
{const g=G(YD);const b=new Bld(),br=LM(0xffffff,{map:rep(TX.brick,3,1)}),wh=LM(0xfff8ea),gr=GL(0x1c6b43,.4),st=LM(0xd8d2c8),n=new Bld();
 b.box(4.6,.9,46,LM(0xffffff,{map:rep(TX.brick,14,.3)}),[-11.4,.45,14]);b.box(4.7,.1,46,st,[-11.4,.95,14]);b.box(.3,.12,46,C.yellow,[-9.2,.95,14]);
 b.box(6,4.4,20,br,[-17,3.1,14]);b.box(6.3,.4,20.3,st,[-17,1.1,14]);for(let i=0;i<6;i++){const z=5.6+i*3.4;if(i===2||i===4){b.box(.12,2.5,1.5,gr,[-13.95,2.3,z]);b.box(.06,.9,1.1,C.glow,[-13.87,2.9,z]);for(const q of[-.86,.86])b.box(.16,2.7,.16,wh,[-13.93,2.35,z+q]);b.box(.18,.18,2,wh,[-13.93,3.66,z]);for(let q=0;q<18;q++){const a=q/18*2*PI;n.sph(.1,C.gar,[-13.78,2.95+Math.cos(a)*.34,z+Math.sin(a)*.34]);}n.box(.08,.16,.26,C.velvet,[-13.72,2.6,z]);}else{b.a(new THREE.PlaneGeometry(1.8,1.8),winM,[-13.97,2.9,z],[0,PI/2,0]);for(const q of[-.98,.98])b.box(.14,2,.16,wh,[-13.95,2.9,z+q]);b.box(.3,.16,2.2,wh,[-13.9,1.88,z]);b.box(.16,.16,2.2,wh,[-13.93,3.88,z]);n.sph(.3,snowM,[-13.8,1.98,z],[.6,.35,3]);}}
 const sh=new THREE.Shape([[-3.7,0],[0,2.9],[3.7,0]].map(q=>new THREE.Vector2(...q)));b.a(new THREE.ExtrudeGeometry(sh,{depth:21.4,bevelEnabled:false}),br,[-17,5.25,3.3]);for(const s of[-1,1]){n.a(new THREE.BoxGeometry(5.1,.42,22),snowM,[-17+s*1.95,6.95,14],[0,0,-s*.665]);b.a(new THREE.BoxGeometry(5.0,.12,21.8),gr,[-17+s*1.95,6.68,14],[0,0,-s*.665]);}
 for(const z of[8,20]){b.box(.9,2.2,.9,br,[-17.6,8.6,z]);n.box(1,.2,1,snowM,[-17.6,9.75,z]);}
 // canopy
 b.box(3.4,.14,20,gr,[-12.4,4.5,14],[0,0,-.07]);n.box(3.5,.26,20.2,snowM,[-12.4,4.7,14],[0,0,-.07]);b.box(.1,.34,20.2,wh,[-10.72,4.32,14]);for(let i=0;i<5;i++){const z=4.6+i*4.7;b.cyl(.07,.09,3.4,gr,[-10.9,2.7,z]);b.a(new THREE.TorusGeometry(.6,.045,6,12,PI/2),gr,[-10.9,3.7,z],[0,PI/2,0]);b.a(new THREE.TorusGeometry(.6,.045,6,12,PI/2),gr,[-10.9,3.7,z],[0,-PI/2,0]);}
 for(let i=0;i<66;i++){const z=4.2+i*.3,y=4.02-.14*Math.abs(Math.sin(i*.42));n.sph(.075,C.bulbs[i%5],[-10.64,y,z]);}for(let i=0;i<60;i++){const l=R(.1,.4);n.a(new THREE.ConeGeometry(.035,l,6),ICE,[-10.66,4.2-l/2,4.1+i*.33],[PI,0,0]);}
 b.done(g,INK1,[br,winM,st]);n.done(g,null);
 const sg=add(g,new THREE.BoxGeometry(.12,.95,5.4),gr,[-13.75,5.1,14]);const sp=add(g,new THREE.PlaneGeometry(5.2,.82),txt('PINE HOLLOW',5.2,.82,{bg:'#1c6b43',c:'#fff0d2',bd:'#f2c230',r:10}),[-13.67,5.1,14]);sp.rotation.y=PI/2;
 // clock on a post by the track
 CLK=G(YD,[3.5,0,1.0]);const c=new Bld();c.cyl(.09,.13,3.3,gr,[0,1.7,0]);c.cyl(.25,.3,.3,gr,[0,.25,0]);c.cyl(.78,.78,.34,gr,[0,3.75,0],[PI/2,0,0],36);c.cyl(.68,.68,.38,C.lampC||(C.lampC=LM(0xfff6e0,{emissive:0xffe0a0,emissiveIntensity:.35})),[0,3.75,0],[PI/2,0,0],36);for(let i=0;i<12;i++)c.box(.05,.13,.4,C.dark,[Math.sin(i*PI/6)*.57,3.75+Math.cos(i*PI/6)*.57,0],[0,0,-i*PI/6]);c.done(CLK);const cs=new Bld();cs.sph(.55,snowM,[0,4.5,0],[1.1,.3,.45]);cs.done(CLK,null);CLK.h=[.34,.52].map((l,i)=>{const q=G(CLK,[0,3.75,0]);add(q,new THREE.BoxGeometry(i?.05:.08,l,.42),C.dark,[0,l/2-.05,0]);return q;});CLK.set=h=>{CLK.h[0].rotation.z=-h/12*2*PI;CLK.h[1].rotation.z=-fr(h)*2*PI;};
 // Christmas tree beside the platform
 const tr=G(YD,[-12.2,1,31]);const tg=pineGeo(222);const tm=add(tr,tg,pineM);tm.scale.setScalar(1.05);const tb=new Bld();for(let i=0;i<120;i++){const u=i/120,y=1.6+u*5.4,r=1.85*(1-u*.93),a=i*.9;tb.sph(.1,C.bulbs[i%5],[Math.cos(a)*r,y,Math.sin(a)*r]);}for(let i=0;i<5;i++){const a=i/5*2*PI;tb.a(new THREE.ConeGeometry(.13,.5,4),C.glow,[Math.sin(a)*.26,8.0+Math.cos(a)*.26,0],[0,0,-a]);}tb.sph(.2,C.glow,[0,8.0,0]);for(const[x,z,s,c1]of[[1.3,1,.7,C.red],[-.9,1.5,.55,C.yellow],[1.7,-.4,.5,C.teal],[.2,1.9,.45,C.green]]){tb.box(s,s,s,c1,[x,s/2,z]);tb.box(s*1.03,s*1.03,s*.16,C.white,[x,s/2,z]);tb.box(s*.16,s*1.03,s*1.03,C.white,[x,s/2,z]);}tb.done(tr,INK1,C.bulbs);
 // yard lamps
 for(const[x,z]of[[3.5,-13],[3.5,34],[-3.5,-9],[10.9,24],[11.2,-14],[-3.5,42]]){const l=new Bld();l.cyl(.06,.1,5.4,gr,[0,2.7,0]);l.cyl(.18,.22,.4,gr,[0,.3,0]);l.box(1.1,.07,.07,gr,[0,5.3,0]);for(const s of[-.5,.5]){l.a(new THREE.ConeGeometry(.32,.26,16),gr,[s,5.18,0]);l.sph(.15,C.lampY||(C.lampY=new THREE.MeshBasicMaterial({color:0xffe2a0})),[s,5.0,0]);l.sph(.3,snowM,[s,5.32,0],[1,.35,1]);}const q=l.done(G(YD,[x,0,z]),INK1,[C.lampY]);LAMPS.push([x,5,z]);}
 // water tower
 const w=new Bld(),wg=G(YD,[20.5,0,-30]);for(const[a,c2]of[[-1.7,-1.7],[1.7,-1.7],[-1.7,1.7],[1.7,1.7]])w.box(.26,6,.26,C.wood,[a,3,c2]);for(const y of[1.8,4])for(const s of[-1,1]){w.box(3.6,.14,.14,C.wood,[0,y,s*1.7],[0,0,s*.35]);w.box(.14,.14,3.6,C.wood,[s*1.7,y,0],[s*.35,0,0]);}w.cyl(2.5,2.5,3.4,LM(0xc88a50,{map:rep(TX.wood,8,1)}),[0,7.6,0],null,30);for(const y of[6.4,7.6,8.8])w.tor(2.52,.05,C.iron,[0,y,0],[PI/2,0,0]);w.a(new THREE.ConeGeometry(2.8,1.5,30),snowM,[0,10,0]);w.done(wg);
 // cabins with lit windows
 const cb=(x,z,ry,s,col)=>{const q=G(YD,[x,gy(x,z)-.1,z]);q.rotation.y=ry;q.scale.setScalar(s);const h=new Bld(),wl=plank(col);h.box(6,3,4.6,wl,[0,1.5,0]);for(const a of[-1.7,1.7])h.a(new THREE.PlaneGeometry(1.1,1.1),winM,[a,1.7,2.32]);h.box(.9,1.9,.1,C.green,[0,1,2.32]);h.a(new THREE.PlaneGeometry(1.1,1.1),winM,[3.02,1.7,0],[0,PI/2,0]);h.a(new THREE.PlaneGeometry(1.1,1.1),winM,[-3.02,1.7,0],[0,-PI/2,0]);const s2=new THREE.Shape([[-2.7,0],[0,2.1],[2.7,0]].map(k2=>new THREE.Vector2(...k2)));h.a(new THREE.ExtrudeGeometry(s2,{depth:6,bevelEnabled:false}),wl,[-3,2.95,0],[0,PI/2,0]);h.box(.7,1.8,.7,br,[1.8,4.8,-.6]);h.done(q,INK1,[winM]);const r=new Bld();for(const s3 of[-1,1])r.box(6.8,.4,3.8,snowM,[0,4.05,s3*1.5],[s3*.66,0,0]);r.box(.85,.18,.85,snowM,[1.8,5.75,-.6]);r.done(q,null);};
 cb(25,-2,-1.2,1.15,0xb8703a);cb(27,16,-1.7,1.2,0xa04a34);cb(24,48,-2.2,1.1,0x9a6a48);cb(-24,-12,1.3,1.2,0xa86238);cb(24,-56,-.5,1.2,0xa04a34);cb(-16,62,2.4,1.1,0xb8703a);
 // telegraph poles
 const p=new Bld(),pw=LM(0x6a4a30),wi=LM(0x2a2622);for(let i=0;i<9;i++){const z=-90+i*26,x=21;p.cyl(.1,.15,7.4,pw,[x,3.7,z]);for(const y of[6.4,7])p.box(1.8,.12,.12,pw,[x,y,z]);for(const s of[-.75,.75])for(let j=0;j<6;j++){const f=q=>-.6*Math.sin(q*PI),u0=j/6,u1=(j+1)/6;p.box(.03,.03,26/6+.05,wi,[x+s,7.1+(f(u0)+f(u1))/2,z+(u0+u1)*13],[-Math.atan2(f(u1)-f(u0),26/6),0,0]);}}p.done(YD,null);}
// lamp glows + 3 real warm lights that follow the nearest action
const dotT=ctex(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);});
const spr=(n,map,o={},P=scene)=>Array.from({length:n},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false,...o}));s.visible=false;s.u=[rnd(),rnd(),rnd()];P.add(s);return s;});
const LG=LAMPS.flatMap(([x,y,z])=>[-.5,.5].map(s=>{const q=spr(1,dotT,{color:0xffc46a,blending:THREE.AdditiveBlending})[0];q.position.set(x+s,y,z);q.scale.setScalar(2.6);return q;}));
const PLT=[0,1,2].map(()=>{const l=new THREE.PointLight(0xffb45a,0,17,1.5);scene.add(l);return l;});
const HLG=[0,1].map(()=>{const q=spr(1,dotT,{color:0xfff0c0,blending:THREE.AdditiveBlending})[0];return q;});
// ---- bunk room (open front) far from the yard
const BED=G(scene,[900,0,0]);{const b=new Bld(),wl=LM(0xffc890,{map:rep(TX.wood,1,1),emissive:0x5a2a10,emissiveIntensity:.5}),fl=plank(0xc98a58),q=ctex(512,512,(x,w,h)=>{const c=['#d8382f','#fff0d2','#1f8a92','#f2b61e'];for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=c[(i*3+j*2)%4];x.fillRect(i*64,j*64,64,64);x.strokeStyle='rgba(255,255,255,.7)';x.setLineDash([8,6]);x.lineWidth=3;x.strokeRect(i*64+6,j*64+6,52,52);}});
 b.box(9,.2,6,fl,[0,-.1,0]);for(let i=0;i<14;i++)b.box(9,.45,.2,wl,[0,.22+i*.43,-2.6]);b.box(.2,6,6,wl,[-3.2,3,0]);b.box(.2,6,6,wl,[3.4,3,0]);b.box(1.9,1.9,.1,C.white,[1.1,3.1,-2.45]);
 // bed runs along x, head at the left
 b.box(.18,1.5,1.7,C.wood,[-2.1,.75,-.9]);b.box(.18,.95,1.7,C.wood,[1.75,.48,-.9]);b.box(3.8,.26,1.6,C.wood,[-.2,.5,-.9]);b.box(3.7,.3,1.5,C.white,[-.2,.75,-.9]);b.box(1.5,.08,1,LM(0xb3201c),[1,.05,1.1]);b.done(BED,INK1);
 const qg=new THREE.BoxGeometry(2.75,.42,1.72,20,3,12);{const p=qg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(p.getY(i)>0)p.setY(i,p.getY(i)+.58*Math.exp(-(z-.22)*(z-.22)/.3)*(1-.45*cl((x+.6)/1.6))+.04*Math.sin(x*6)*Math.cos(z*5));}qg.computeVertexNormals();}BED.q=add(BED,qg,LM(0xffffff,{map:rep(q,1.5,1)}),[.35,.98,-.88]);{const o=new THREE.Mesh(qg,INK1);o.position.copy(BED.q.position);BED.add(o);}
 const pg=new THREE.SphereGeometry(.5,24,16);const pl=add(BED,pg,LM(0xffffff),[-1.55,1.06,-.9]);pl.scale.set(.85,.42,1.35);
 const wt=ctex(256,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#16306e');g.addColorStop(1,'#4a78c0');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#fff6d8';x.beginPath();x.arc(186,66,26,0,7);x.fill();for(let i=0;i<40;i++){x.beginPath();x.arc(rnd()*w,rnd()*150,R(1,2.4),0,7);x.fill();}x.fillStyle='#dbe9ff';x.fillRect(0,206,w,50);for(const X of[30,80,140,220]){x.fillStyle='#2a5a5a';for(let k=0;k<3;k++){x.beginPath();x.moveTo(X-26+k*6,210-k*26);x.lineTo(X,160-k*26);x.lineTo(X+26-k*6,210-k*26);x.fill();}x.fillStyle='#eef5ff';x.beginPath();x.moveTo(X-10,126);x.lineTo(X,108);x.lineTo(X+10,126);x.fill();}x.strokeStyle='#fff8ea';x.lineWidth=12;x.beginPath();x.moveTo(128,0);x.lineTo(128,h);x.moveTo(0,128);x.lineTo(w,128);x.stroke();});
 const wm=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.6),new THREE.MeshBasicMaterial({map:wt}));wm.position.set(1.1,3.1,-2.38);BED.add(wm);
 const n=new Bld();n.box(.8,.9,.8,C.wood,[2.7,.45,-1.6]);n.cyl(.16,.2,.1,C.brass,[2.7,.95,-1.6]);n.cyl(.15,.15,.36,C.glow,[2.7,1.18,-1.6]);n.a(new THREE.ConeGeometry(.2,.16,16),C.brass,[2.7,1.44,-1.6]);
 for(let i=0;i<30;i++){const x=-2.9+i*.2;n.sph(.055,C.bulbs[i%5],[x,5.0-.22*Math.abs(Math.sin(i*.42)),-2.42]);}n.done(BED,INK1,[C.glow,...C.bulbs]);
 BED.L=new THREE.PointLight(0xffb45a,0,14,1.3);BED.L.position.set(1.6,2.6,1.4);BED.add(BED.L);}
// ---- freezer: a full bottle, then BANG
const FRZ=G(scene,[1000,0,0]);{const lv={value:0},fr2={value:0};kit(FRZ,'freezer',{},(x,y,z)=>[x*.4,y*.4]);
 const pk=(w,h,f,p,ry,rx=0)=>{const m=add(FRZ,new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:ctex(512,Math.round(512*h/w),f),transparent:true,alphaTest:.3}),p);m.rotation.set(rx,ry,0,'YXZ');m.castShadow=false;return m;};
 pk(.62,.24,(x,w,h)=>{x.font='900 150px Mont';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=26;x.strokeStyle='#7a1220';x.strokeText('VANILLA',w/2,h/2,w*.92);x.fillStyle='#fff6dc';x.fillText('VANILLA',w/2,h/2,w*.92);},[-1.26,1.74,.045],.1);
 pk(.74,.5,(x,w,h)=>{x.fillStyle='#fff';x.beginPath();x.ellipse(w/2,h/2,w*.47,h*.42,-.08,0,7);x.fill();x.fillStyle='#2f8a3a';x.font='900 190px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('PEAS',w/2,h*.47,w*.74);for(let i=0;i<7;i++){x.fillStyle=i%2?'#6fce5a':'#4fae46';x.beginPath();x.arc(w*(.24+i*.087),h*(.76+.03*(i%2)),22,0,7);x.fill();x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.arc(w*(.24+i*.087)-7,h*(.76+.03*(i%2))-8,6,0,7);x.fill();}},[1.24,1.5,-.44],-.24,-.16);
 pk(.66,.17,(x,w,h)=>{x.fillStyle='#fff';x.font='900 96px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('ICE POPS',w/2,h/2,w*.95);},[1.375,1.17,.603],.22);
 const gm=glassMat({k:'b',fr:fr2,base:.045,edge:.95,env:1.35,side:THREE.DoubleSide}),lvl=(m,key,up)=>{const o=m.onBeforeCompile;m.userData={raw:1,sf:'lv'};return hook(m,key,s=>{s.uniforms.lv=lv;s.vertexShader='varying vec3 vLP;\n'+s.vertexShader.replace('void main() {','void main() {vLP=position;');s.fragmentShader='varying vec3 vLP;uniform float lv;float lh(vec2 p){return sin(p.x*9.+p.y*5.)*.5+sin(p.x*17.-p.y*13.+1.)*.3+sin(p.y*29.+p.x*7.)*.2;}\n'+s.fragmentShader.replace('void main() {','void main() {float lf=lv+.11*lh(vLP.xz+vLP.y*.15)-vLP.y;'+(up?'if(lf<0.)discard;':'if(lf>0.)discard;')).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.75,.95,1.1)*smoothstep(.09,.0,abs(lf))*'+(up?'1.1':'.5')+';');});};
 const wm=lvl(new THREE.MeshPhysicalMaterial({color:0xeaf8ff,roughness:.03,metalness:0,transmission:.92,thickness:.9,ior:1.33,attenuationColor:new THREE.Color(0x3fa8ea),attenuationDistance:.9,envMap:ENV,envMapIntensity:.6,specularIntensity:.6,emissive:0x1a6fae,emissiveIntensity:.08}),'fwater',0);
 const im=lvl(new THREE.MeshPhysicalMaterial({color:0xf2fbff,roughness:.2,metalness:0,transmission:.8,thickness:.7,ior:1.28,attenuationColor:new THREE.Color(0x9adcf8),attenuationDistance:1.1,clearcoat:1,clearcoatRoughness:.08,envMap:ENV,envMapIntensity:.9,emissive:0x6fc0ea,emissiveIntensity:.1,bumpMap:rep(TX.snow,3,3),bumpScale:2}),'fice',1);
 const cw=lvl(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6,emissive:0xbfe6ff,emissiveIntensity:.35}),'fcore',1),bb=lvl(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.1,emissive:0xe8f8ff,emissiveIntensity:.5}),'fbub',1);
 const eg=new THREE.MeshStandardMaterial({color:0xe4faff,roughness:.1,envMap:ENV,envMapIntensity:1.2,emissive:0x7fd0f0,emissiveIntensity:.3,transparent:true,opacity:.75,side:THREE.DoubleSide});eg.userData={raw:1,sf:'e'};
 FRZ.bt=G(FRZ,[0,1.03,.1]);const K=kit(FRZ.bt,'bottle',(n)=>({glassB:gm,waterB:wm,iceB:im,coreW:cw,bub:bb,edgeB:eg})[n],(x,y,z)=>[Math.atan2(z,x)/PI,y*.4]);for(const q of['glass','ice','water','core'])K[q].traverse(o=>o.castShadow=false);K.glass.children[0].renderOrder=5;
 const s0=seed;seed=313;const SH=Object.keys(K).filter(q=>/^s\d/.test(q)).map((q,i)=>{const g=K[q],b=new THREE.Box3();g.children.forEach(m=>{m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox);});const c=b.getCenter(new THREE.Vector3());g.children.forEach(m=>{m.geometry.translate(-c.x,-c.y,-c.z);m.renderOrder=5;m.castShadow=false;});const a=Math.atan2(c.z,c.x),q2=Math.hypot(c.x,c.z)<.12?R(0,6.28):a;return{g,c,a:q2,o:rnd(),v:R(1.3,3.4)*(Math.sin(q2)>.4?1.35:1),u:R(.2,2.6),r:[R(-7,7),R(-7,7),R(-7,7)]};});
 const chips=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.03,0),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.1,envMap:ENV,emissive:0xcdefff,emissiveIntensity:.6}),220);chips.frustumCulled=false;chips.castShadow=false;chips.r=Array.from({length:220},()=>[R(0,6.28),R(.8,4.6),R(-.3,3.2),R(.1,2.1),R(.4,1.6)]);FRZ.bt.add(chips);seed=s0;
 FRZ.L=new THREE.PointLight(0xeaf6ff,0,12,1.1);FRZ.L.position.set(.9,4.4,2.0);FRZ.add(FRZ.L);
 // f = freezing 0..1 (an ice front climbs the bottle), ck = cracking 0..1, b2 = seconds since the burst (played in slow motion)
 FRZ.set=(f,ck,b2)=>{const T=b2<=0?0:b2<.07?b2*1.3:.091+(b2-.07)*.42,bu=b2>0,cr=ck>0||bu;lv.value=lerp(-.25,2.75,f);fr2.value=cl(f*1.05);K.water.visible=f<.995;K.ice.visible=K.core.visible=f>.01;const sw=1+.02*f+.045*ck+(bu?.05*cl(T*9):0);K.ice.scale.set(sw,1+.03*ck,sw);K.core.scale.copy(K.ice.scale);K.glass.visible=!cr;
  SH.forEach((q,i)=>{q.g.visible=cr;if(!cr)return;const on=ez(cl((ck-q.o*.8)/.2)),d=on*(.012+.02*q.o),cx=Math.cos(q.a),cz=Math.sin(q.a);if(!bu){q.g.position.set(q.c.x+cx*d,q.c.y,q.c.z+cz*d);q.g.rotation.set(0,0,0);return;}let y=q.c.y+q.u*T-4.9*T*T*.8;const rr=q.v*T;if(y<.03)y=.03;q.g.position.set(q.c.x+cx*(rr+.03),y,q.c.z+cz*(rr+.03));q.g.rotation.set(q.r[0]*T,q.r[1]*T,q.r[2]*T);});
  K.cap.position.y=.1*ck+(bu?2.6*T-3*T*T:0);K.cap.position.x=bu?.5*T:0;K.cap.rotation.z=bu?-2.2*T:.05*ck;chips.visible=bu;if(bu){const M=new THREE.Matrix4(),E=new THREE.Euler(),Q=new THREE.Quaternion();chips.r.forEach((r,i)=>{const rr=.5+r[1]*T;Q.setFromEuler(E.set(r[0]*9*T+i,i,r[2]*8*T));M.compose(new THREE.Vector3(Math.cos(r[0])*rr,Math.max(.03,r[3]+r[2]*T-3.9*T*T),Math.sin(r[0])*rr),Q,new THREE.Vector3(r[4],r[4],r[4]));chips.setMatrixAt(i,M);});chips.instanceMatrix.needsUpdate=true;}};}
const FOIL=(h0)=>{const m=GL(0xffffff,.16,.75,{envMapIntensity:1.1});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFP=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFP;').replace('#include <opaque_fragment>',`{float nv=abs(dot(normal,normalize(vViewPosition)));vec3 c2=floor(vFP*16.);float fl=fract(sin(dot(c2,vec3(12.9,78.2,37.7)))*43758.5);vec3 hue=.5+.5*cos(6.2831*(vec3(0.,.33,.67)+${h0.toFixed(2)}+nv*2.2+dot(vFP,vec3(1.1,.9,1.3))+fl*.18));outgoingLight=outgoingLight*.42+hue*hue*(.42+.5*fl*fl)+pow(fl,14.)*.7;}\n#include <opaque_fragment>`);};m.customProgramCacheKey=()=>'foil'+h0;return m;};
const FO=[0,.3,.62].map(FOIL);const gift=(P,x,y,z,s,i,ry=0)=>{const g=G(P,[x,y,z]);g.rotation.y=ry;const b=new Bld(),rb=C.velvet;b.box(s,s*.8,s,FO[i%3],[0,s*.4,0]);b.box(s*1.02,s*.82,s*.17,rb,[0,s*.4,0]);b.box(s*.17,s*.82,s*1.02,rb,[0,s*.4,0]);for(const q of[-1,1])b.a(new THREE.TorusGeometry(s*.15,s*.05,8,18),rb,[q*s*.15,s*.92,0],[0,0,q*.5]);b.done(g);return g;};
for(const[x,z,s,i,a,y]of[[-9.75,17.4,.9,0,.2,1],[-10.7,17.9,.75,1,-.3,1],[-9.8,18.6,.6,2,.5,1],[-9.75,17.45,.55,2,.7,1.74],[-10.1,31.6,.8,1,.3,1],[-10.9,32.6,.65,0,-.2,1]])gift(YD,x,y,z,s,i,a);
// ---- cab interior (hers) sits on track C, looking back at the driver
const CAB=G(YD,[TC,1.62,120]);C.winB=new THREE.MeshBasicMaterial({map:ctex(256,350,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7fb4ea');g.addColorStop(.6,'#ffd9a0');g.addColorStop(1,'#fff0d8');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#b9b4da';x.beginPath();x.moveTo(0,h*.66);x.lineTo(60,h*.48);x.lineTo(110,h*.6);x.lineTo(180,h*.42);x.lineTo(w,h*.62);x.lineTo(w,h);x.lineTo(0,h);x.fill();x.fillStyle='#f4f8ff';x.beginPath();x.moveTo(0,h*.8);x.quadraticCurveTo(w*.5,h*.68,w,h*.78);x.lineTo(w,h);x.lineTo(0,h);x.fill();x.fillStyle='#2f5a4a';for(const[a,b]of[[30,.8],[74,.76],[196,.77],[232,.8]]){for(let q=0;q<3;q++){x.beginPath();x.moveTo(a,h*b-70+q*18);x.lineTo(a-14-q*5,h*b-34+q*18);x.lineTo(a+14+q*5,h*b-34+q*18);x.fill();}}})});
{kit(CAB,'cabin',{},(x,y,z,m)=>m==='winB'?[(x-.55)/.54,(y-1.61)/.74]:m==='woodF'?[z*.3,x*.9]:m==='woodD'?[y*.45,x*.8+z]:[(x+z)*.45,y*.8]);
 const face=(n,lab,col)=>new THREE.MeshLambertMaterial({map:ctex(256,256,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);const A0=PI*.78,A1=PI*2.22;x.lineWidth=16;x.strokeStyle=col;x.beginPath();x.arc(128,128,104,A0+(A1-A0)*.72,A1);x.stroke();x.strokeStyle='#2a1c14';for(let i=0;i<=n;i++){const a=A0+i/n*(A1-A0),q=i%5?98:86;x.lineWidth=i%5?4:7;x.beginPath();x.moveTo(128+Math.cos(a)*q,128+Math.sin(a)*q);x.lineTo(128+Math.cos(a)*114,128+Math.sin(a)*114);x.stroke();}x.fillStyle='#2a1c14';x.textAlign='center';x.textBaseline='middle';x.font='900 24px Mont';for(let i=0;i<=n;i+=5){const a=A0+i/n*(A1-A0);x.fillText(i*2,128+Math.cos(a)*66,128+Math.sin(a)*66);}x.font='900 22px Mont';x.fillText(lab,128,190);x.save();x.translate(128,128);x.rotate(A0+(A1-A0)*({MPH:.12,WATER:.6,OIL:.55,AIR:.7,AMP:.4}[lab]));x.fillStyle='#d4261e';x.beginPath();x.moveTo(-22,-7);x.lineTo(84,0);x.lineTo(-22,7);x.fill();x.restore();x.fillStyle='#e8b02a';x.beginPath();x.arc(128,128,15,0,7);x.fill();x.lineWidth=4;x.stroke();})});
 [[-1.0,2.2,.24,20,'MPH','#d4261e'],[-.42,2.26,.18,20,'WATER','#f0561e'],[-1.1,1.74,.13,10,'OIL','#d4261e'],[-.76,1.74,.13,10,'AIR','#2f9be8'],[-.42,1.8,.13,10,'AMP','#ffc61a']].forEach(([x,y,q,n,l,c])=>{const m=add(CAB,new THREE.CircleGeometry(q*.93,40),face(n,l,c),[x,y,-1.468]);m.castShadow=false;const gl=add(CAB,new THREE.CircleGeometry(q*.93,40),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.0}),[x,y,-1.45]);gl.visible=false;});
 // pine garland with lamp-shaped bulbs, swagged under the ceiling
 const b=new Bld();C.gar=C.gar||LM(0x1f7a3e);const gl2=LM(0x2f9a50),gz=(i,n)=>{const u=i/n*4;return[-1.42+i/n*2.84,2.76-.17*Math.sin(PI*fr(u)),-1.42];};const s0=seed;seed=77;for(let i=0;i<=120;i++){const[x,y,z]=gz(i,120);for(let q=0;q<4;q++){const a=R(0,6.28);b.a(new THREE.ConeGeometry(.02,.13,4),q%2?C.gar:gl2,[x+Math.cos(a)*.035,y+Math.sin(a)*.035,z+R(-.02,.05)],[R(-.7,.7),0,a-PI/2]);}}seed=s0;
 for(let i=3;i<=117;i+=6){const[x,y,z]=gz(i,120);b.cyl(.017,.017,.035,C.brass,[x,y-.035,z+.06],null,8);b.sph(.034,C.bulbs[(i/6|0)%5],[x,y-.085,z+.06],[.9,1.3,.9]);}b.done(CAB,INK(.006),C.bulbs);
 const l=new Bld();l.cyl(.035,.045,.62,C.steel,[0,.31,0]);l.sph(.1,C.red,[0,.66,0]);CAB.lv=l.done(CAB);CAB.lv.position.set(.1,1.08,.72);
 gift(CAB,.95,.0,-.75,.62,0,.3);gift(CAB,.98,.5,-.78,.42,2,-.25);gift(CAB,-.78,1.09,.86,.2,2,.35);CAB.L=new THREE.PointLight(0xffc27a,0,8,1.1);CAB.L.position.set(.5,2.55,.9);CAB.add(CAB.L);}

// ---- rooms behind the glass
const DNK={value:.2};{const side=shoot(CAB,{at:1.2,r:[-1.7,1.7,.05,3.1],l:[.4,2.5,0]},'x',1024,920),end=shoot(CAB,{at:-.6,r:[-1.5,1.5,.05,3.1],l:[0,2.5,.2]},'z',1024,1040),eng=shoot(ENG,{at:1.4,r:[-6.7,1.6,1.65,3.95],l:[2.4,3.4,-2]},'x',2048,568);
 const her=roomMat({b0:[-1.42,1.3,1.5],b1:[1.42,4.3,5.0],side,end,eng}),his=roomMat({b0:[-1.48,1.7,1.5],b1:[1.48,4.3,4.05],side,end,lit:DNK,tint:0x9fd0e0});scene.traverse(o=>{if(o.material===WIN.her)o.material=her;else if(o.material===WIN.his)o.material=his;});
 const cm=glassMat({k:'w',base:.05,edge:.5,env:.9});const wg=[];for(const sd of[-1,1])for(let i=0;i<8;i++){const q=new THREE.PlaneGeometry(1.1,1.17);q.rotateY(sd*PI/2);q.translate(sd*1.4405,2.99,-5.25+i*1.5);wg.push(q);}const wm=mergeGeometries(wg);COACH.forEach((g,k2)=>{const m=new THREE.Mesh(wm,cm);m.renderOrder=2;g.add(m);if(k2===0){const e=new THREE.PlaneGeometry(.8,.8);e.translate(0,3.2,6.112);const m2=new THREE.Mesh(e,cm);m2.renderOrder=2;g.add(m2);}});}

// ===== Dec 22 material pass (user's list): winter reflections, settled snow, many small lights
// 9 environment map made from this place: sky, sun, white ground, ridge line and warm lamps, so paint and brass mirror the yard
const WENV=(()=>{const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(50,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;void main(){vec3 n=normalize(d);float a=atan(n.x,n.z),r=.07+.05*abs(sin(a*3.1))+.03*abs(sin(a*7.7+1.));vec3 q=mix(vec3(1.25,1.12,.98),vec3(.32,.6,1.05),smoothstep(0.,.55,n.y));q=mix(vec3(.42,.5,.68),q,smoothstep(r-.012,r+.012,n.y));q=mix(vec3(.86,.9,1.02),q,smoothstep(-.02,.0,n.y));float s=max(0.,dot(n,normalize(vec3(-.6,.45,.65))));q+=vec3(9.,7.6,5.4)*smoothstep(.985,.995,s)+vec3(.7,.5,.3)*pow(s,8.);q+=vec3(2.6)*smoothstep(.02,.0,abs(n.y-.82)-.05)*step(.25,abs(n.x));gl_FragColor=vec4(q,1.);}`})));
 const b=new THREE.MeshBasicMaterial({color:new THREE.Color(7,4.4,1.8)});for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.7,10,8),b);const a=i/9*2*PI+.3;m.position.set(Math.sin(a)*26,5.5,Math.cos(a)*26);s.add(m);}return pm.fromScene(s,.012,.1,100).texture;})();
const ENVM=new Set();scene.traverse(o=>{const m=o.material;if(m&&m.envMap===ENV){m.envMap=WENV;ENVM.add(m);m.userData.ei=m.envMapIntensity;}});const envI=f=>ENVM.forEach(m=>{m.envMapIntensity=m.userData.ei*f;});
// 8 settled snow: anything facing up turns white, with a ragged noisy edge; uS is how much has fallen
const SNW={value:1},SNH={value:0};
const snowy=(m,U,key)=>{if(m.userData.sn)return m;m.userData.sn=1;const old=m.onBeforeCompile;m.onBeforeCompile=(s,q)=>{old&&old.call(m,s,q);s.uniforms.uS=U;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSP,vSN;').replace('#include <project_vertex>',`vec4 sP=vec4(transformed,1.);vec3 sN=normal;
#ifdef USE_INSTANCING
sP=instanceMatrix*sP;sN=mat3(instanceMatrix)*sN;
#endif
vSP=(modelMatrix*sP).xyz;vSN=normalize(mat3(modelMatrix)*sN);
#include <project_vertex>`);s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vSP,vSN;uniform float uS;float sh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float sv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh(i),sh(i+vec2(1.,0.)),f.x),mix(sh(i+vec2(0.,1.)),sh(i+vec2(1.,1.)),f.x),f.y);}`).replace('#include <color_fragment>',`#include <color_fragment>
{float n=sv(vSP.xz*3.1+vSP.y)*.6+sv(vSP.xz*9.+vSP.y*3.)*.4;float a=smoothstep(.0,.16,vSN.y-1.25+uS*.95+(n-.5)*.42);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.97,1.),a);}`);};m.customProgramCacheKey=()=>'snow'+key;m.needsUpdate=true;return m;};
{const ok=m=>m&&!Array.isArray(m)&&(m.isMeshLambertMaterial||m.isMeshStandardMaterial)&&!m.transparent&&!m.alphaTest&&!(m.transmission>0)&&m!==snowM&&(!m.vertexColors||m.userData.kit)&&!FO.includes(m);
 const mp=new Map(),skip=new Set([ENG,VLV,FALL,ICP,PUD,JET,DROPS,DIN]);const w=o=>{if(skip.has(o))return;if(ok(o.material)){if(!mp.has(o.material)){const c=o.material.clone();if(ENVM.has(o.material)){c.userData.ei=o.material.userData.ei;ENVM.add(c);}mp.set(o.material,snowy(c,SNH,'h'));}o.material=mp.get(o.material);}o.children.forEach(w);};w(NL);
 const mq=new Map(),sk2=new Set([HL,NL,CAB,...COACH]);const v=o=>{if(sk2.has(o))return;if(ok(o.material)&&o.material.map!==undefined&&!(o.material.map&&o.material.map.image===TX.ballast.image)){if(!mq.has(o.material)){const c=o.material.clone();if(ENVM.has(o.material)){c.userData.ei=o.material.userData.ei;ENVM.add(c);}mq.set(o.material,snowy(c,SNW,'w'));}o.material=mq.get(o.material);}o.children.forEach(v);};v(YD);}
// 15 hundreds of little lights: a halo on every bulb and coloured pools on the snow
const HALO=[];const halo=(P,L,size=.75)=>{const g=new THREE.BufferGeometry(),p=[],c=[],q=new THREE.Color();for(const[x,y,z,h]of L){p.push(x,y,z);q.setHex(h);c.push(q.r,q.g,q.b);}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const m=new THREE.PointsMaterial({map:dotT,size,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});m.onBeforeCompile=s=>{s.uniforms.tmI=INT.tm;s.vertexShader='uniform float tmI;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nfloat tw=.5+.5*sin(tmI*3.6+float(gl_VertexID)*2.094);vColor.rgb*=.45+1.15*tw*tw;');};const o=new THREE.Points(g,m);o.frustumCulled=false;P.add(o);HALO.push(m);return o;};
const BCOL=[0xff3b30,0xffd23a,0x3fd36a,0x3fa9ff,0xff7ad0];
const poolT=ctex(1024,256,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.globalCompositeOperation='lighter';const bl=(X,Y,r,c,a)=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=a;x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r);};for(let i=0;i<8;i++)bl((i+.5)*w/8,h*.36,86,'#ffb45a',.62);for(let i=0;i<16;i++)bl((i+.5)*w/16,h*(.42+.16*(i%2)),62,'#'+BCOL[i%5].toString(16).padStart(6,'0'),.5);x.globalCompositeOperation='multiply';x.globalAlpha=1;const e=x.createLinearGradient(0,0,0,h);e.addColorStop(0,'#fff');e.addColorStop(.6,'#777');e.addColorStop(1,'#000');x.fillStyle=e;x.fillRect(0,0,w,h);const f=x.createLinearGradient(0,0,w,0);f.addColorStop(0,'#000');f.addColorStop(.05,'#fff');f.addColorStop(.95,'#fff');f.addColorStop(1,'#000');x.fillStyle=f;x.fillRect(0,0,w,h);});
const poolM=new THREE.MeshBasicMaterial({map:poolT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:THREE.DoubleSide});const pool=(P,x0,x1,z0,z1,y)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([x0,y,z0,x0,y,z1,x1,y,z0,x1,y,z1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));g.setIndex([0,1,2,2,1,3]);const m=new THREE.Mesh(g,poolM);m.renderOrder=2;P.add(m);};
COACH.forEach((g,k2)=>{const L=[];for(const s of[-1,1])for(let i=3;i<96;i+=6){const u=i/96;L.push([s*1.66,3.73-.2*Math.abs(Math.sin(u*PI*8)),-5.9+u*11.8,BCOL[(i/6|0)%5]]);}if(k2===0)for(let i=1;i<46;i+=3){const q=i/45*8.2;let x,y;if(q<2.4){x=-1.36;y=1.5+q;}else if(q<5.8){const a=PI-(q-2.4)/3.4*PI;x=Math.cos(a)*1.36;y=3.9+Math.sin(a)*.22;}else{x=1.36;y=3.9-(q-5.8);}L.push([x*.97,y,6.25,BCOL[(i/3|0)%5]]);}halo(g,L);for(const s of[-1,1])pool(g,s*1.75,s*3.9,-6,6,.345);});
{const L=[];for(let i=0;i<66;i++)L.push([-10.6,4.02-.14*Math.abs(Math.sin(i*.42)),4.2+i*.3,BCOL[i%5]]);halo(YD,L,.6);pool(YD,-10.4,-13.6,4,24,1.02);const T=[];for(let i=0;i<120;i++){const u=i/120,y=2.6+u*5.4,r=1.9*(1-u*.93),a=i*.9;T.push([-12.2+Math.cos(a)*r,y,31+Math.sin(a)*r,BCOL[i%5]]);}T.push([-12.2,9,31,0xffcf73]);halo(YD,T,.85);
 const N=[];for(const s of[-1,1])for(let i=0;i<70;i++){const z=-6.8+i*.155;if(z>1.4&&z<4.1||i%5!==2)continue;N.push([s*1.66,3.68-.16*Math.abs(Math.sin(i*.32)),z,BCOL[(i/5|0)%5]]);}halo(WRE,N,.7);}

// ===== surface + light pass (Dec 23, user's 12-point list). Load after the world is built, then call SURF(scene) once and SURFtick(t,{...}) each frame before rendering.
// 1 procedural noise, 2 bump/normal detail, 3 roughness with wet patches, 6 subsurface glow (snow, ice), 8 caustics, 9 fresnel rim: injected into every solid Lambert/Standard/Physical material, in object space so it sticks to moving things.
const SU={sV:{value:new THREE.Vector3(0,1,0)},sC:{value:new THREE.Color(1,1,1)},rC:{value:new THREE.Color(.6,.8,1)},tm:{value:0},cau:{value:0},cP:{value:new THREE.Vector3()}};
const SFN=`varying vec3 vOP,vON,vWQ;uniform vec3 sV,sC,rC,cP;uniform float tm,cau;
float s3h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float s3n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(s3h(i),s3h(i+vec3(1,0,0)),f.x),mix(s3h(i+vec3(0,1,0)),s3h(i+vec3(1,1,0)),f.x),f.y),mix(mix(s3h(i+vec3(0,0,1)),s3h(i+vec3(1,0,1)),f.x),mix(s3h(i+vec3(0,1,1)),s3h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float s3f(float fr){return 1.-smoothstep(.25,.75,fr);}
float caus(vec2 u,float t){vec2 p=mod(u*6.2832,6.2832)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float q=t*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c/=4.;c=1.17-pow(c,1.4);return clamp(pow(abs(c),8.),0.,1.4);}
`;
const SVT=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP,vON,vWQ;').replace('#include <project_vertex>',`vec4 oP=vec4(transformed,1.);vec3 oN=normal;
#ifdef USE_INSTANCING
oP=instanceMatrix*oP;oN=mat3(instanceMatrix)*oN;
#endif
vOP=oP.xyz;vON=oN;vWQ=(modelMatrix*oP).xyz;
#include <project_vertex>`);};
const SKIND={paint:{GR:.045,A1:.0022,F1:2.1,A2:.00022,F2:26,WET:.5,SSS:0,RIM:.32},snow:{GR:.07,A1:.045,F1:2.3,A2:.004,F2:21,WET:.3,SSS:1,RIM:.1},ground:{GR:.12,A1:.02,F1:2.6,A2:.004,F2:17,WET:.9,SSS:0,RIM:.2},matte:{GR:.09,A1:.004,F1:4,A2:.0009,F2:30,WET:.25,SSS:0,RIM:.28},ice:{GR:.02,A1:.004,F1:5,A2:0,F2:20,WET:0,SSS:2,RIM:.55}};
function surf(m,kind){if(m.userData.sf)return m;m.userData.sf=kind;const K=SKIND[kind],std=!!m.isMeshStandardMaterial,old=m.onBeforeCompile,ok=m.customProgramCacheKey,base=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?ok.call(m):'';const d=Object.entries(K).map(([a,b])=>`#define SF_${a} ${(+b).toFixed(6)}`).join('\n')+'\n';
 m.onBeforeCompile=(s,r)=>{old&&old.call(m,s,r);Object.assign(s.uniforms,SU);SVT(s);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+d+SFN)
  .replace('#include <color_fragment>',`#include <color_fragment>
float sfW=length(fwidth(vOP)),sfa=s3n(vOP*SF_F1),sfb=s3n(vOP*SF_F2),sfc=s3n(vOP*SF_F2*2.7),f1=s3f(sfW*SF_F1),f2=s3f(sfW*SF_F2),f3=s3f(sfW*SF_F2*2.7);float sfUp=smoothstep(.55,.95,normalize(vON).y);
float sfWet=SF_WET*smoothstep(.52,.66,s3n(vOP*vec3(.9,.35,.9)+7.3)*.7+sfa*.3)*mix(.45,1.,sfUp);
diffuseColor.rgb*=1.+SF_GR*((sfa-.5)*.9*f1+(sfb-.5)*1.1*f2+(sfc-.5)*.9*f3);diffuseColor.rgb*=1.-.26*sfWet*(1.-step(.5,SF_SSS)*.75);`)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor*(1.+.55*(s3n(vOP*vec3(5.,1.1,5.))-.45))*(1.-.8*sfWet),.04,1.);`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float hh=(sfa*SF_A1*f1+sfb*SF_A2*f2)*(1.-.85*sfWet);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(dt)*normal-gr);}`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{vec3 V=normalize(vViewPosition);float nv=clamp(dot(normal,V),0.,1.),fz=pow(1.-nv,3.2),nl=dot(normal,sV),bk=pow(clamp(dot(V,-sV)*.5+.5,0.,1.),3.);
totalEmissiveRadiance+=rC*SF_RIM*fz*(.35+.65*clamp(nl+.6,0.,1.))*mix(vec3(1.),diffuseColor.rgb,.55);
totalEmissiveRadiance+=rC*sfWet*(.05+.55*pow(1.-nv,4.))${std?'*.5':''};
#if ${K.SSS?1:0}
totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.16,.34,.62)*.09*(1.-clamp(nl,0.,1.))*SF_SSS+sC*vec3(1.,.66,.42)*bk*(.05+.3*fz)*SF_SSS);
{float g=s3h(floor(vOP*62.));totalEmissiveRadiance+=vec3(1.)*step(.9965,g)*pow(fract(g*913.7+dot(V,vec3(3.1,5.7,2.3))),12.)*1.5*s3f(sfW*30.);}
#endif
if(cau>0.){vec3 dq=vWQ-cP;float fa=cau*smoothstep(4.6,.8,length(dq*vec3(1.,1.1,.75)))*smoothstep(3.2,.2,dq.y)*step(-.3,dq.y);if(fa>.001){vec2 cu=abs(normalize(vON).x)>.6?vWQ.zy:vWQ.xz;totalEmissiveRadiance+=vec3(.55,.9,1.)*fa*.75*caus(cu*.42+vWQ.y*.05,tm*.8+3.);}}}`);};
 m.customProgramCacheKey=()=>base+'surf'+kind+(std?1:0);m.needsUpdate=true;return m;}
function SURF(root,pick){root.traverse(o=>{const L=Array.isArray(o.material)?o.material:[o.material];for(const m of L){if(!m||m.isShaderMaterial||!(m.isMeshLambertMaterial||m.isMeshStandardMaterial)||m.userData.sf)continue;const k=pick(m,o);if(k)surf(m,k);}});}
// 7 planar reflection: the world mirrored in flat water / ice at height h
const PRF={rt:new THREE.WebGLRenderTarget(540,960,{type:THREE.HalfFloatType,samples:2}),cam:new THREE.PerspectiveCamera(),m:{value:new THREE.Matrix4()},t:{value:null},pl:new THREE.Plane(new THREE.Vector3(0,1,0),0)};PRF.t.value=PRF.rt.texture;
function mirrorMat(m,o={}){m.userData.sf='water';const old=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{old&&old.call(m,s,r);Object.assign(s.uniforms,SU,{tRf:PRF.t,mRf:PRF.m});SVT(s);s.vertexShader=s.vertexShader.replace('varying vec3 vOP','uniform mat4 mRf;varying vec4 vRf;varying vec3 vOP').replace('#include <project_vertex>','vRf=mRf*modelMatrix*vec4(transformed,1.);\n#include <project_vertex>');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tRf;varying vec4 vRf;\n'+SFN).replace('#include <opaque_fragment>',`{vec3 V=normalize(vViewPosition);float nv=clamp(dot(normalize(normal),V),0.,1.);vec2 rp=${(o.rip??.02).toFixed(3)}*vec2(s3n(vec3(vWQ.xz*3.4,tm*1.3))-.5,s3n(vec3(vWQ.zx*3.1,tm*1.1+9.))-.5);vec3 rf=vec3(0.);vec2 ru=vRf.xy/vRf.w+rp;for(int i=0;i<5;i++)rf+=min(texture2D(tRf,ru+vec2(0.,(float(i)-2.)*${(o.blur??.0025).toFixed(4)})).rgb,vec3(2.));rf/=5.;
 float fk=clamp(${(o.base??.22).toFixed(2)}+.75*pow(1.-nv,2.6),0.,.88);outgoingLight=mix(outgoingLight,rf,fk);
 float ca=caus(vWQ.xz*.34,tm*.75)+.5*caus(vWQ.zx*.55+.3,tm*.9+4.);outgoingLight+=vec3(.6,.92,1.)*ca*${(o.ca??.3).toFixed(2)}*(1.-fk*.6);}
#include <opaque_fragment>`);};m.customProgramCacheKey=()=>'mirror'+JSON.stringify(o);m.needsUpdate=true;return m;}
function mirrorRender(h,hide){const c=PRF.cam,p=camera.position,f=new THREE.Vector3();camera.getWorldDirection(f);c.fov=camera.fov;c.aspect=camera.aspect;c.near=camera.near;c.far=camera.far;c.position.set(p.x,2*h-p.y,p.z);const u=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1);c.up.set(-u.x,u.y,-u.z).normalize();c.up.set(u.x,-u.y,u.z).negate();c.lookAt(p.x+f.x,2*h-p.y-f.y,p.z+f.z);c.updateProjectionMatrix();c.updateMatrixWorld();
 PRF.m.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);const v=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);PRF.pl.constant=-h;const cp=renderer.clippingPlanes,au=renderer.shadowMap.autoUpdate;renderer.clippingPlanes=[PRF.pl];const rt=renderer.getRenderTarget();renderer.setRenderTarget(PRF.rt);renderer.clear();renderer.render(scene,c);renderer.setRenderTarget(rt);renderer.clippingPlanes=cp;hide.forEach((o,i)=>o.visible=v[i]);}
function SURFtick(t){SU.tm.value=t;SU.sV.value.copy(sun.position).sub(sun.target.position).normalize();
 PU.sW.value.copy(SU.sV.value);PU.sK.value.copy(sun.color).multiplyScalar(Math.min(1.2,sun.intensity/2));SU.sC.value.copy(PU.sK.value);SU.sV.value.transformDirection(camera.matrixWorldInverse);PU.cR.value.setFromMatrix4(camera.matrixWorld);PU.cY.value=camera.position.y;PU.tH.value=Math.tan(camera.fov*PI/360);if(scene.fog)PU.fC.value.copy(scene.fog.color);}

// ===== story: she leaves her engine running, he shuts his off. One yard, gliding cameras, no shake.
const FIN=75.9;
OUTFIT.gran={coat:'#c22f36',collar:'point',collarC:'#e9dcc6',scarf:'#1f9a62',scarf2:'#fff3dc',chestPockets:1,buttons:'#f2c230',belt:'#5a3418',pouch:1,cap:'ushanka',capC:'#9a4f1e',hairS:'side',hair:'#dcdad6',glasses:1,lash:1,lips:'#b8323a',glove:'#f4e6cc',boot:'#5a3418',stitch:1};
OUTFIT.newguy={coat:'#2f48a8',zip:1,collar:'point',collarC:'#f2f4fa',chestPockets:1,patch:'#ffc61a',belt:'#2a2230',cap:'beanie',capC:'#ffb81e',hairS:'short',hair:'#8a3f1a',freckles:1,glove:'#ff7a1e',boot:'#3a2a20',stitch:1};
OUTFIT.pj={coat:'#f2f6ff',stripes:'#5fa3ea',collar:'round',collarC:'#5fa3ea',cap:'beanie',capC:'#ffb81e',hairS:'short',hair:'#8a3f1a',freckles:1,glove:'#ffffff',boot:'#d8322a'};
const GR=pup(OUTFIT.gran),NG=pup(OUTFIT.newguy),PJ=pup(OUTFIT.pj),CAST=[GR,NG,PJ];
const EX=[{...OUTFIT.woman,coat:'#2f8f6a'},{...OUTFIT.kid,cap:'beanie',capC:'#e53935'},{...OUTFIT.farmer,cap:'ushanka',capC:'#5a4a3a',furC:'#cbb79a'},{...OUTFIT.oldwoman,coat:'#7a4fa0',cap:'beanie',capC:'#e87ab0'},{...OUTFIT.captain,coat:'#2f4a7a'},{...OUTFIT.woman,coat:'#e08a2a',hair:'#2a1a12',skirtC:'#a8601a',cap:'beanie',capC:'#2f9f8a'}].map((o,i)=>pupExtra(o,{lw:1.5,face:[55,38,62,24,48,56][i]}));
const PP=(P,t,x,z,beats,o={})=>{pput(P,x,z,{y:o.y??gy(x,z)+.02,s:o.s||1.1,flip:o.flip,yaw:o.yaw});P.pl.material.clippingPlanes=o.clip||null;P.pl.material.depthFunc=o.top?THREE.AlwaysDepth:THREE.LessEqualDepth;const pr=prun(P,t,beats,o);if(!o.still&&camera.position.x<500&&!CAB.visible){const nx=Math.max(0,CAST.indexOf(P));breath(nx,P,t,pr._hd||0,o.s||1.1,o.talk);}};
renderer.localClippingEnabled=true;
const at=(()=>{const c=s=>s.toLowerCase().replace(/[^a-z']/g,'');return(w,n=0)=>{let k=0;for(const q of words)if(c(q.w)===w&&k++===n)return q.s;throw new Error('no word '+w);};})();
// ---- smoke, dust, snow
const puffT=ctex(256,256,(x,w,h)=>{const cs=[];for(let i=0;i<9;i++){const a=i/9*2*PI;cs.push([128+Math.cos(a)*50,128+Math.sin(a)*44,R(40,58)]);}cs.push([128,128,70]);x.filter='blur(5px)';for(const[d,c,q]of[[0,'#cdc8d4',4],[-6,'#e4e0e6',-3],[-13,'#f6f3f3',-11],[-20,'#ffffff',-20]]){x.fillStyle=c;for(const[a,b,r]of cs){x.beginPath();x.arc(a+d*.6,b+d,Math.max(2,r+q),0,7);x.fill();}}});
const SMK=[spr(30,puffT),spr(30,puffT)],DST=spr(30,puffT),ZZ=[0,1,2].map(()=>spr(1,ctex(128,128,x=>{x.font='900 104px Mont';x.textAlign='center';x.textBaseline='middle';x.lineWidth=16;x.lineJoin='round';x.strokeStyle='#1a1210';x.strokeText('Z',64,68);x.fillStyle='#fff';x.fillText('Z',64,68);}))[0]);
// ===== extra life (Dec 23): breath in cold air, footprints, headlight beam, powder off the wheels, birds, shooting star, twinkling lights
const FXT={tm:{value:0}};
const BRS=spr(18,puffT);BRS.forEach(s=>s.material.color.setHex(0xffffff));
// breath: small clouds from the mouth, quicker while talking; hd = head angle (radians, + = screen right)
function breath(slot,P,t,hd,s,talk){const N=6,rt=talk?2.3:.62,life=talk?1.0:1.25,up=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0),q=P.g.position,hy=q.y+P.HT*s*.555;for(let i=0;i<N;i++){const S=BRS[slot*N+i],a0=t*rt/N+i/N+slot*.37,a=(a0-Math.floor(a0))*N/rt;if(a>life||(!talk&&i%2)){S.visible=false;continue;}const u=a/life,sd=Math.sin(hd),d=(.13+u*.42)*s*(Math.abs(sd)<.25?.25:1)*(sd<0?-1:1);S.visible=true;const f=new THREE.Vector3().subVectors(camera.position,q).setY(0).normalize();S.position.set(q.x+up.x*d+f.x*.12,hy+u*.2,q.z+up.z*d+f.z*.12);const z=(.09+u*.36)*s;S.scale.set(z*1.25,z,1);S.material.rotation=S.u[0]*6+u;S.material.opacity=.62*cl(a*9)*Math.pow(1-u,1.4);}}
// footprints: pressed boot marks with a lit rim
const FTP=(()=>{const T=ctex(128,256,(x,w,h)=>{const f=(o,c,k)=>{x.fillStyle=c;x.beginPath();x.ellipse(64+o,88+o,34*k,62*k,0,0,7);x.fill();x.beginPath();x.ellipse(64+o,200+o,26*k,32*k,0,0,7);x.fill();};x.filter='blur(3px)';f(-5,'rgba(255,255,255,.95)',1.12);x.filter='blur(2px)';f(0,'rgba(92,118,176,.85)',1);x.filter='none';x.fillStyle='rgba(66,88,146,.55)';for(let i=0;i<6;i++)x.fillRect(42,46+i*16,44,6);});
 const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(.15,.3).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:T,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),80);m.frustumCulled=false;m.renderOrder=1;m.visible=false;scene.add(m);return m;})();
let FTN=0;function prints(a,b,dist,st=.36,o={}){const D=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/D,dz=(b[1]-a[1])/D,M=new THREE.Matrix4(),q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.atan2(-dx,-dz));for(let i=0;i*st<=dist&&FTN<80;i++){const s=i%2?1:-1,x=a[0]+dx*i*st+dz*s*.075,z=a[1]+dz*i*st-dx*s*.075;if(o.skip&&o.skip(x,z))continue;M.compose(new THREE.Vector3(x,(o.y??gy(x,z))+.018,z),q,new THREE.Vector3(1,1,1));FTP.setMatrixAt(FTN++,M);}FTP.count=FTN;FTP.visible=FTN>0;FTP.instanceMatrix.needsUpdate=true;}
// headlight beam: a soft cone of lit air with drifting snow dust, and its pool on the track
const BEAM=(()=>{const L=20,g=new THREE.CylinderGeometry(2.7,.24,L,48,24,true);g.rotateX(PI/2);g.translate(0,0,L/2);const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,uniforms:{tm:FXT.tm,I:{value:.3}},vertexShader:'varying vec3 p,n,v;void main(){p=position;n=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);v=q.xyz;gl_Position=projectionMatrix*q;}',
 fragmentShader:`varying vec3 p,n,v;uniform float tm,I;float h(vec3 q){return fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);}float nn(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){float u=p.z/${L.toFixed(1)},e=pow(max(abs(dot(normalize(n),normalize(v))),1e-4),1.7),a=pow(max(1.-u,0.),1.8)*smoothstep(0.,.03,u)*e*(.6+.8*nn(p*vec3(1.6,1.6,.7)+vec3(tm*.3,tm*.15,-tm*1.6)));gl_FragColor=vec4(vec3(1.,.86,.58)*a*I*2.2,1.);}`});
 const o=new THREE.Mesh(g,m);o.position.set(0,2.72,7.2);o.rotation.x=.055;o.frustumCulled=false;o.renderOrder=6;o.visible=false;HL.add(o);
 const pt=ctex(128,256,(x,w,h)=>{const r=x.createRadialGradient(64,90,4,64,120,120);r.addColorStop(0,'rgba(255,226,160,1)');r.addColorStop(.5,'rgba(255,206,120,.4)');r.addColorStop(1,'rgba(255,200,110,0)');x.fillStyle=r;x.fillRect(0,0,w,h);}),pg=new THREE.PlaneGeometry(5.4,13);pg.rotateX(-PI/2);const pm2=new THREE.MeshBasicMaterial({map:pt,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});const pl=new THREE.Mesh(pg,pm2);pl.position.set(0,.47,14.2);pl.renderOrder=3;pl.visible=false;HL.add(pl);o.pl=pl;return o;})();
const beam=i=>{BEAM.visible=BEAM.pl.visible=i>0;BEAM.material.uniforms.I.value=i;BEAM.pl.material.opacity=Math.min(.8,i*1.3);};
// powder snow thrown up along a moving train
const POW=(()=>{const n=420,g=new THREE.BufferGeometry(),p=new Float32Array(n*3),s=new Float32Array(n),c=new Float32Array(n);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('sz',new THREE.BufferAttribute(s,1));g.setAttribute('al',new THREE.BufferAttribute(c,1));const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:dotT},col:{value:new THREE.Color(1,1,1)}},vertexShader:'attribute float sz,al;varying float a;void main(){a=al;vec4 q=modelViewMatrix*vec4(position,1.);gl_PointSize=min(260.,sz*1500./-q.z);gl_Position=projectionMatrix*q;}',fragmentShader:'uniform sampler2D map;uniform vec3 col;varying float a;void main(){float k=texture2D(map,gl_PointCoord).a*texture2D(map,gl_PointCoord).r;gl_FragColor=vec4(col,k*a);}'});const o=new THREE.Points(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=4;o.r=Array.from({length:n},()=>[rnd(),rnd(),rnd(),rnd()]);scene.add(o);return o;})();
function powder(t,x,z0,v,o={}){POW.visible=true;const p=POW.geometry.attributes.position,s=POW.geometry.attributes.sz,a=POW.geometry.attributes.al,L=o.L||26;POW.r.forEach((r,i)=>{const lf=.5+r[3]*.8,u=fr(t/lf+r[0]),zb=z0+7-r[1]*L,sd=r[2]<.5?-1:1,w=u*lf;p.setXYZ(i,x+sd*(1.15+w*(.5+r[3]*1.3)),.42+Math.sin(PI*Math.min(1,u*1.15))*(.25+r[3]*.75)*(o.h||1),zb-w*v*.55+.3*Math.sin(r[0]*40+t*3));s.setX(i,(.18+u*.75)*(.6+r[3]*.7));a.setX(i,(o.a??.34)*cl(u*8)*Math.pow(1-u,1.2));});p.needsUpdate=s.needsUpdate=a.needsUpdate=true;}
// birds: perched, then up and away when the horn goes
const BIRDS=(()=>{const bm=LM(0x2a2f44),bk=LM(0xf2a83a),A=[];for(let i=0;i<11;i++){const g=G(scene),b=new Bld();b.sph(.09,bm,[0,0,0],[.8,.8,1.5]);b.sph(.06,bm,[0,.07,.12]);b.a(new THREE.ConeGeometry(.02,.07,6),bk,[0,.065,.2],[PI/2,0,0]);b.box(.09,.012,.16,bm,[0,.01,-.18]);b.done(g,INK(.01));g.w=[-1,1].map(s=>{const h=G(g,[s*.05,.03,0]),q=new THREE.Shape();q.moveTo(0,-.07);q.quadraticCurveTo(.2,-.1,.36,.03);q.quadraticCurveTo(.18,.08,0,.09);const m=add(h,new THREE.ShapeGeometry(q).rotateX(PI/2),new THREE.MeshLambertMaterial({color:0x3a4160,side:THREE.DoubleSide}));m.scale.x=s;return h;});g.u=[rnd(),rnd(),rnd()];g.visible=false;A.push(g);}return A;})();
function birds(t,t0,perch,dir){BIRDS.forEach((g,i)=>{const p=perch[i%perch.length],a=t-t0-g.u[0]*.35;g.visible=true;if(a<0){g.position.set(p[0]+(i%3-1)*.22,p[1]+.02*Math.abs(Math.sin(t*3+i)),p[2]);g.rotation.set(0,g.u[1]*6,0);g.w.forEach((w,j)=>w.rotation.z=(j?-1:1)*1.35);return;}const v=1.6+g.u[2]*1.3,x=dir[0]+(g.u[1]-.5)*.9,z=dir[1]+(g.u[2]-.5)*.7;g.position.set(p[0]+(i%3-1)*.22+x*a*v*1.6,p[1]+a*v*.95+.25*a*a,p[2]+z*a*v*1.6);g.rotation.set(-.35,Math.atan2(x,z),0);const f=Math.sin(t*(26+g.u[0]*8)+i);g.w.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.15+.95*f));});}
function fxReset(){for(const s of BRS)s.visible=false;for(const g of BIRDS)g.visible=false;FTN=0;FTP.visible=false;POW.visible=false;beam(0);skyM.uniforms.ss.value=-1;}
let SMC=0xffffff;
function smoke(q,t,L,e,o={}){const N=30,rate=o.rate||8,life=N/rate*(o.life||1);SMK[q].forEach((s,i)=>{const age=((t*rate+i)%N)/rate;if(age>life){s.visible=false;return;}const p=(o.pos?o.pos(t-age):[L.position.x,L.position.z]);s.visible=!(o.until&&t-age>o.until);const g=1-Math.exp(-age*1.4);s.position.set(p[0]+e[0]+(s.u[0]-.5)*(.1+age*.7)+age*(o.dx??.35),e[1]+.1+g*2.0*(o.up||1)+age*.4,p[1]+e[2]+(s.u[1]-.5)*(.1+age*.6));const sc=(.35+g*1.9)*(o.s||1)*(.8+.4*s.u[2]);s.scale.set(sc,sc,1);s.material.rotation=s.u[0]*6+age*.5;s.material.color.setHex(SMC);s.material.opacity=cl(age*7)*Math.pow(1-age/life,1.3)*.92;});}
function dust(t,x,y,z,o={}){DST.forEach(s=>{const a=fr(t*(o.rate||1.2)+s.u[0]);s.visible=true;s.position.set(x+(s.u[1]-.5)*(o.w||2)+(o.vx||0)*a,y+a*(o.up||1),z+(s.u[2]-.5)*(o.d||2)+(o.vz||0)*a);const q=(.3+a*1.4)*(o.s||1);s.scale.set(q,q,1);s.material.color.setHex(0xffffff);s.material.opacity=(1-a)*(o.op||.7)*cl(a*8);});}
const FLK=(()=>{const n=900,g=new THREE.BufferGeometry(),p=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({map:dotT,size:.1,transparent:true,depthWrite:false,opacity:.95,color:0xffffff}));m.frustumCulled=false;m.r=Array.from({length:n},()=>[rnd(),rnd(),rnd(),rnd()]);scene.add(m);return m;})();
function flakes(t){const c=camera.position,p=FLK.geometry.attributes.position,D=26;FLK.r.forEach((r,i)=>{const w=(v,o)=>o+((v-o)%D+D)%D-D/2;p.setXYZ(i,w(r[0]*D+.5*Math.sin(t*.8+r[3]*6)+t*.4,c.x),w(r[1]*D-t*(.9+r[3]*.7),c.y),w(r[2]*D+.4*Math.cos(t*.7+r[3]*9),c.z));});p.needsUpdate=true;}
// ---- light moods (blendable)
const MOOD={
 gold:{a:0x3f83d8,b:0x9ccdf2,c:0xffe3b0,sc:0xffd890,sd:[-.6,.22,.75],sun:0xffe9cc,si:2.05,h:1.15,hc:0xa9ccff,hg:0xb9c4ee,fog:0xe8dfe0,tint:[1.01,1,1.0],h1:0xf3e2dc,h2:0xe9eef6,cl:0xfff0dc,lamp:.35,au:0,st:0,sm:0xfff4e6},
 dusk:{a:0x4456b0,b:0xd898b0,c:0xffb878,sc:0xff8a40,sd:[-.6,.05,.75],sun:0xffb48c,si:1.7,h:1.05,hc:0xa8b4f8,hg:0xa098cc,fog:0xd89ab0,tint:[1.04,.98,1],h1:0xe0a0b8,h2:0xc8a8d0,cl:0xffb8a8,lamp:1,au:0.12,st:.2,sm:0xf0c8d0},
 night:{a:0x0d2468,b:0x2a56b0,c:0x6a96dc,sc:0x9fc0ff,sd:[.5,.5,.6],sun:0xaecbff,si:1.75,h:.95,hc:0x86a8f4,hg:0x7088c8,fog:0x6f94d6,tint:[1,1.02,1.08],h1:0x8fb0ea,h2:0x7c9cdc,cl:0x7f9fe0,lamp:1.5,au:1,st:1,sm:0xb4c6f2},
 pre:{a:0x2447a6,b:0x6f8fdc,c:0xffbcae,sc:0xff9a80,sd:[.5,.06,.8],sun:0xe4dcff,si:1.8,h:1.1,hc:0xa8c0ff,hg:0x98a8dc,fog:0xb4b4e4,tint:[1,1,1.04],h1:0xd4bce4,h2:0xb0b4e8,cl:0xffc4d0,lamp:1.3,au:0.3,st:.4,sm:0xe0c8ea},
 dawn:{a:0x4a90dc,b:0xffc08a,c:0xffe09a,sc:0xffc860,sd:[.25,.13,.95],sun:0xffdca8,si:2.15,h:1.15,hc:0xb0ccff,hg:0xb8b8e8,fog:0xffe0c4,tint:[1.02,1,.98],h1:0xffd0b8,h2:0xf4dce0,cl:0xffd8b8,lamp:.5,au:0,st:0,sm:0xffeacc}};
const cA=new THREE.Color(),cB=new THREE.Color(),mxc=(t,a,b,u)=>t.copy(cA.setHex(a)).lerp(cB.setHex(b),u);let LMPF=0;
const LMPF_=l=>.62*l;function mood(A,B=A,u=0){const a=MOOD[A],b=MOOD[B],U=skyM.uniforms,n=k2=>lerp(a[k2],b[k2],u);for(const q of['a','b','c','sc'])mxc(U[q].value,a[q],b[q],u);U.sd.value.set(...a.sd.map((v,i)=>lerp(v,b.sd[i],u)));U.st.value=n('st');U.au.value=n('au');envI(lerp(1,.62,cl(n('st'))));{const g=cl(.12+LMPF_(n('lamp')));HALO.forEach(m=>m.opacity=.85*g);poolM.opacity=.8*g;}mxc(sun.color,a.sun,b.sun,u);sun.intensity=n('si');hemi.intensity=n('h');mxc(hemi.color,a.hc,b.hc,u);mxc(hemi.groundColor,a.hg,b.hg,u);mxc(scene.fog.color,a.fog,b.fog,u);PU.tint.value.setRGB(...a.tint.map((v,i)=>lerp(v,b.tint[i],u)));mxc(hillM[0].color,a.h1,b.h1,u);mxc(hillM[1].color,a.h2,b.h2,u);CL.forEach(c=>mxc(c.material.color,a.cl,b.cl,u));LMPF=n('lamp');ROOMU.lit.value=lerp(.82,1.45,cl(n('st')+.35*n('au')));ROOMU.sky.value.copy(U.b.value);INT.lit.value=lerp(.5,.95,cl(n('st')+.5*n('au')+.35*(n('lamp')>.9)));SMC=mxc(new THREE.Color(),a.sm,b.sm,u).getHex();C.winB.color.setRGB(1,1,1).lerp(new THREE.Color(0x2c4a86),cl(n('st')*1.2));}
// ---- camera
let CAPY=71,LIT=null;function CAM(p,l,fov=46,o={}){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);PU.F.value=o.foc||Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=o.blur??15;camera.updateProjectionMatrix();}
const mixA=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
const HE_=(x,z,o={})=>{HL.visible=true;HL.position.x=x;roll(HL,z);WRE.visible=!!o.xmas;if(!o.off){beam((o.bm??1)*(.13+.3*cl(LMPF)));HLG[0].visible=true;HLG[0].position.set(x,2.72,z+7.25);HLG[0].scale.setScalar(o.gl||1.9);HLG[0].material.opacity=.75;}};
const HIS=(z=0,o={})=>{NL.visible=true;roll(NL,z);NHOOD.visible=!o.cut;NL.rail.visible=!o.cut;ENG.visible=!!o.cut;NL.ice.visible=!!o.ice;ICP.visible=!!o.ice;ICP.children[0].visible=!!o.fall;SNH.value=o.snow??(o.ice?1:.0);FALL.visible=!!o.fall;const on=!o.off;C.lampN.color.setHex(on?0xfff4cc:0x6a7480);if(on){HLG[1].visible=true;HLG[1].position.set(TB,2.66,z+6.4);HLG[1].scale.setScalar(1.8);HLG[1].material.opacity=.6;}NL.lever.rotation.x=o.lever??(o.off?2.2:-.6);};
const coaches=(x,z)=>COACH.forEach((g,i)=>{g.visible=true;g.position.x=x;roll(g,z-i*12.7);});
const crowd=(t,l)=>l.forEach(([e,x,z,o])=>pidle(EX[e],t,x,z,{y:1.0,ph:e*1.3,s:1.05,...(o||{})}));
const cheer=(t,l)=>l.forEach(([e,x,z],i)=>{pidle(EX[e],t,x,z,{y:1.0+.16*Math.abs(Math.sin(t*5+i*1.4)),ph:e*1.3,s:1.05});});
const PERCH=[[11.2,5.44,-14],[10.72,5.44,-14],[11.68,5.44,-14]];
const TO=at('off');                       // his engine stops
const TPOP=at('popped')+.05,TBURST=at('bursts')+.12;
const E1=HL.EXH[0],E2=HL.EXH[1],EN=NL.EXH[0];
const idle=(t,x,z,o={})=>{smoke(0,t,HL,E1,{rate:8,...o});smoke(1,t,HL,E2,{rate:7,...o});};
const SH=[
// 1 she climbs down and walks off, the engine roaring behind her
[0,(t,d,u)=>{HE_(TA,0);HIS(0);coaches(TC,-26);CLK.set(16.2);mood('gold');idle(t);
  const mv=(T,y0)=>{let y=y0,o=0;for(const[a,y1]of T){const v=cl((t-a)/.2);y=lerp(y,y1,ez(v));o=Math.max(o,Math.sin(PI*v));}return[y,o];},gY=gy(-1.95,2.15)+.04,fR=mv([[.1,.84],[.5,.52],[.9,gY]],1.16),fL=mv([[.3,.84],[.7,.52],[1.1,gY]],1.16),hl=mv([[.2,2.12],[.6,1.8],[1.0,1.5]],2.44),hr=mv([[.0,2.28],[.4,1.96],[.8,1.64]],2.6),FT=y=>lerp(-1.84,-1.62,cl((y-gY)/.15)),
    WK=walkTo(t,1.42,3.75,[-1.8,2.24],[-3.75,5.1]);
  if(t>1.42)prints([-1.95,2.45],[-3.75,5.1],WK.trav-.1,.42);
  if(t<1.38)PP(GR,t,-1.8,2.24,[[-1,'down',{hLw:[-1.57-.1*hl[1],hl[0]-.3,2.6],hRw:[-1.57-.1*hr[1],hr[0]+.02,2.6],fLw:[FT(fL[0])-.12*fL[1],fL[0]+.05*fL[1],2.1],fRw:[FT(fR[0])-.12*fR[1],fR[0]+.05*fR[1],2.34],at:[2,2.15],hd:58,eyes:'open',smile:.4,look:[.3,.5],crouch:16+10*Math.max(fL[1],fR[1]),tilt:.05*(fR[1]-fL[1])}]],{y:Math.min(fL[0],fR[0])*.75+.25*Math.max(fL[0],fR[0])-.05,s:1.1,top:1});
  else PP(GR,t,WK.x,WK.z,[[.9,'down',{at:[2,2.15],hd:58}],[1.38,'down',{trav:WK.trav,tw:WK.tw,at:WK.at,hd:-20,eyes:'happy',smile:.8}],[3.72,'wave',{wave:1,eyes:'happy',smile:1,mouth:.4,rel:-30,hd:-8}]],{top:t<2.2});
  const a=ez(u);CAM(mixA([-4.6,1.55,5.6],[-7.2,2.0,12.6],a),mixA([-1.75,2.1,2.3],[-2.3,2.5,3.6],a),lerp(44,48,a),{blur:lerp(17,10,a),foc:lerp(4.4,6.2,a)});CAPY=lerp(84,74,ez(cl((t-1.75)/.45)));}],
// 2 on purpose
[at('but'),(t,d,u)=>{HE_(TA,0);HIS(0);mood('gold');idle(t);prints([-2.3,3.1],[-4.4,8.6],5.85,.42);PP(GR,t,-4.4,8.6,[[4.0,'hips',{eyes:'open',smile:.5,rel:72,hd:56}],[at('purpose')-.42,'think',{eyes:'smug',smirk:1,brows:1,rel:22,hd:10,tilt:.06}]]);
  const a=ez(u);CAM(mixA([-5.6,1.75,12.0],[-5.3,1.75,11.4],a),[-4.15,1.5,8.6],42,{blur:19});CAPY=75;}],
// 3 empty cab, exhaust, the night rolls by
[at('all')-.1,(t,d,u)=>{HE_(TA,0);HIS(0,{off:1});coaches(TC,-26);const n=ez(cl((u-.05)/.6));mood('gold','night',n);CLK.set(lerp(16.2,29,ez(u)));idle(t,0,0,{s:1.15});skyM.uniforms.ss.value=(t-at('burning')+.25)/.85;skyM.uniforms.sA.value.set(-.02,.40,-.9);skyM.uniforms.sB.value.set(.78,.17,-.62);
  const a=ez(u);CAM(mixA([-4.7,3.1,5.6],[-7.8,7.2,12.8],a),mixA([-1.45,3.1,3.2],[.6,6.4,-4],a),lerp(38,48,a),{blur:lerp(16,7,a)});CAPY=76;}],
// 4 the new guy laughs, pulls STOP, and shouts
[at('the',1)-.12,(t,d,u)=>{HE_(TA,-1);const L=k(t,at('shut'),at('shut')+.28);HIS(0,{off:t>TO+.05,lever:lerp(-.6,2.2,L)});mood('gold');LIT=[24,20,17];smoke(1,t,NL,EN,{rate:9,until:TO});
  const T1=at('shut')-.3,T2=TO+.35,la=lerp(-.6,2.2,L),LV=[TB+1.26,2.72+.56*Math.cos(la),-.6+.56*Math.sin(la)],W1=walkTo(t,at('laughed')+.1,at('shut')-.12,[0,.5],[0,-.4]),zN=L>0?lerp(-.4,.4,ez(cl((t-at('shut'))/.42))):W1.z;PP(NG,t,TB+1.36,zN,[[10,'laugh',{rel:-42,hd:-34}],[at('laughed')+.1,'down',{trav:W1.trav,tw:W1.tw*(L>0?0:1),hRw:mixA([TB+1.4,2.3,zN-.3],LV,k(t,T1-.1,at('shut')-.04)),hLw:L>0?[LV[0],LV[1]-.09,LV[2]+.03]:null,eyes:L>0&&L<1?'closed':'smug',mouthS:L>0&&L<1?'teeth':'line',mouth:.5,smirk:1,rel:60,hd:44,lean:-.16*Math.sin(PI*L)-.02,crouch:46*L*(1-ez(cl((t-at('shut')-.3)/.5)))}],[T2,'pointL',{hL:[40,560],raw:'hL',eyes:'smug',smile:.8,rel:-48,hd:-38,mouthS:'D',mouth:.5}]],{y:1.7,s:1.05,talk:t>at('enjoy')&&t<at('there',1)-.35});
  const a=k(t,TO-.3,at('enjoy')+.5);CAM(mixA([13.6,3.2,1.6],[11.6,3.0,1.9],a),mixA([TB+1,2.6,-.1],[TB+1.2,2.78,.3],a),lerp(44,42,a),{blur:16});CAPY=77;}],
// 5 the Christmas train both of them want
[at('there',1)-.15,(t,d,u)=>{HE_(TA,-8);HIS(-8,{off:1});coaches(TC,17.5);mood('gold','dusk',.35);idle(t);crowd(t,[[0,-9.8,24.5],[1,-9.5,26],[2,-10.4,22.5],[3,-10.6,27],[4,-9.9,20.5]]);
  prints([-5.9,36],[-4.95,28.5],7.4,.42);prints([-2.4,35.5],[-3.3,28.6],6.8,.42);PP(GR,t,-4.95,28.3,[[14,'hips',{eyes:'open',smile:.5,at:[-7,20],hd:-62}],[at('ready'),'cross',{eyes:'smug',smirk:1,rel:52,hd:48,look:[.5,0]}]]);PP(NG,t,-3.3,28.4,[[14,'hips',{eyes:'smug',smirk:1,at:[-7,20],hd:-58}],[at('ready')+.1,'fist',{eyes:'angry',mouthS:'teeth',mouth:.5,rel:-50,hd:-46,look:[-.5,0]}]]);
  const a=ez(cl(u*1.05));CAM(mixA([-1.9,2.3,25.5],[-3.7,2.25,35.0],a).map((v,i)=>i===1?v+3.6*Math.sin(PI*a):v),mixA([-6.2,2.75,14.5],[-4.75,2.35,24],a),lerp(52,46,a),{blur:lerp(8,10,a),foc:lerp(9,6.7,a)});CAPY=80;}],
// 6 sun goes down: hers rumbles, his goes silent
[at('the',2)-.1,(t,d,u)=>{HE_(TA,0);HIS(0,{off:1,ice:t>at('silent')});coaches(TC,-26);const n=u*2;n<1?mood('gold','dusk',ez(n)):mood('dusk','night',ez(cl(n-1)));LIT=[lerp(-20,16,ez(u)),lerp(20,30,u),24];idle(t,0,0,{s:1.1});CLK.set(lerp(16.5,21,ez(u)));
  const a=k(t,at('rumbled'),at('his',1)+.25);CAM(mixA([-2.6,1.7,18.2],[9.2,2.1,18.8],a),mixA([.5,2.6,5],[6.3,3.5,5],a),46,{blur:9});CAPY=76;}],
// 7 frost creeps up his windows
[at('by')-.12,(t,d,u)=>{HIS(0,{off:1,ice:1});HE_(TA,0);mood('night');LIT=[24,24,18];idle(t);frost(k(t,at('ice')-.9,at('windows')+.3)*1.0);const a=ez(u);CAM(mixA([13.2,3.3,6.4],[10.7,3.75,4.2],a),mixA([TB+1.2,3.4,2.4],[TB+1.5,3.6,2.8],a),42,{blur:13});CAPY=76;}],
// 8 he sleeps like a baby
[at('and',3)-.08,(t,d,u)=>{BED.visible=true;BED.L.intensity=26;mood('night');sun.intensity=.5;hemi.intensity=1.3;const X=900;pput(PJ,X-1.27,-.5,{y:1.3,s:1.12});PJ.g.rotation.y=0;PJ.pl.material.clippingPlanes=[new THREE.Plane(new THREE.Vector3(-1,0,0),X-.86)];prun(PJ,t,[[20,'down',{eyes:'closed',smile:.9,mouth:.12+.12*Math.sin(t*3)}]],{});PJ.pl.rotation.set(0,0,PI/2);PJ.pl.position.set(0,0,0);PJ.sh.visible=false;BED.q.scale.y=1+.05*Math.sin(t*3);
  ZZ.forEach((s,i)=>{const a=fr(t*.55+i/3);s.visible=true;s.position.set(X-1.25+a*.9+.1*Math.sin(a*9),1.85+a*1.5,-.3);s.scale.setScalar(.16+.34*a);s.material.opacity=cl(a*6)*(1-ez(cl((a-.7)/.3)));});
  const a=ez(u);CAM(mixA([X-.5,2.3,4.3],[X-1.0,2.0,3.3],a),mixA([X-.7,1.75,-.9],[X-1.12,1.62,-.7],a),46,{blur:9});CAPY=78;}],
// 9 under his engine: clunk, the valve pops
[at('then')-.12,(t,d,u)=>{HIS(0,{off:1,ice:1});HE_(TA,0);frost(1);mood('night','pre',ez(cl(d/2)));LIT=[22,16,16];idle(t);water(t,TPOP);const c=t-at('clunk');if(c>0&&t<TPOP)VLV.cap.position.x=.24+.06*ez(cl(c/.07));
  const a=k(t,at('then'),at('clunk')-.3),b=k(t,TPOP-.1,at('itself')+.3);CAM(mixA(mixA([14.2,1.5,9.5],[10.7,1.25,2.0],a),[13.4,1.9,5.6],b),mixA(mixA([TB+1.2,1.5,2],[TB+1.45,1.0,-.6],a),[TB+2.2,1.3,-.5],b),lerp(44,42,a),{blur:lerp(10,15,a)});CAPY=78;}],
// 10 three hundred gallons into the snow; he comes running in pyjamas
[at('and',4)-.1,(t,d,u)=>{HIS(0,{off:1,ice:1});HE_(TA,0);frost(1);mood('pre');LIT=[24,18,-16];idle(t);water(t,TPOP);const r=walkTo(t,at('three')-.35,at('three')+1.2,[16.6,-2.4],[12.5,-4.0]);prints([16.6,-2.4],[12.5,-4.0],r.trav-.1,.62);
  if(t>at('three')-.2)PP(PJ,t,r.x,r.z,[[at('three')-.4,'down',{run:1,trav:r.trav,tw:r.tw,at:r.at,hd:48,eyes:'wide',mouthS:'O',mouth:.8}],[at('three')+1.25,'scared',{rel:128,hd:74}],[at('into'),'cheer',{hL:[120,380],hR:[480,380],eyes:'wide',mouthS:'O',mouth:.9,rel:-14,hd:6,brows:1,sweat:1}]]);
  dust(t,TB+3.7,.3,-.4,{w:1.4,d:1.6,up:1.3,s:.9,op:.6});const a=ez(u);CAM(mixA([11.6,1.0,-5.6],[15.0,2.7,-12.2],a),mixA([TB+2.1,1.1,-.6],[TB+4.3,1.7,-.4],a),46,{blur:lerp(14,8,a)});CAPY=77;}],
// 11 it was saving its own life
[at('it',3)-.1,(t,d,u)=>{HIS(0,{off:1,ice:1});HE_(TA,0);frost(1);mood('pre');LIT=[22,18,16];idle(t);water(t,TPOP);prints([15.8,8.2],[12.2,3.2],6,.42);PP(PJ,t,12.2,3.0,[[41,'facepalm',{rel:-16}],[at('saving')-.3,'shrug',{eyes:'wide',brow:'up',mouthS:'O',mouth:.35,rel:-54,hd:-48,look:[-.6,-.1],tilt:.08}]]);
  const a=ez(u);CAM(mixA([14.2,1.7,7.6],[13.4,1.7,6.7],a),mixA([11.4,1.45,2.2],[11.4,1.45,2.2],a),44,{blur:11,foc:lerp(5,4.1,a)});CAPY=77;}],
// 12 cutaway: plain water in the pipes
[at('engines')-.1,(t,d,u)=>{HIS(0,{off:1,cut:1});HE_(TA,0);mood('gold');LIT=[24,18,12];tankLevel(1);crack(0);pipeM.map.offset.x=-t*.9;const a=ez(u);CAM(mixA([14.6,3.3,3.2],[13.9,3.0,-4.2],a),mixA([TB,2.75,-1.2],[TB+.2,2.7,-3.4],a),44,{blur:9});CAPY=74;}],
// 13 the bottle in the freezer
[at('and',5)-.1,(t,d,u)=>{FRZ.visible=true;FRZ.L.intensity=7;mood('gold');sun.intensity=.75;hemi.intensity=.62;LIT=[6,18,20];const f=k(t,at('water',2),at('freezes')+.5),b=Math.max(0,t-TBURST);FRZ.set(f,k(t,at("it's"),TBURST),b);if(b>0&&b<1)dust(TBURST+b*.8,1000,2.0,.3,{w:1.5,d:1,up:1.2,s:.8,op:.6*(1-b)});
  const a=ez(u),p=pop(t,TBURST,.9);CAM(mixA([999.0,2.7,6.1],[1000.35,2.5,5.0],a).map((v,i)=>i===2?v-.55*p:v),[1000,2.35,0],42,{blur:9,foc:lerp(5.6,4.4,a)});CAPY=80;}],
// 14 ice cracks solid iron
[at('in',1)-.1,(t,d,u)=>{HIS(0,{off:1,cut:1});HE_(TA,0);mood('night');LIT=[20,20,14];tankLevel(1);pipeM.map.offset.x=0;crack(k(t,at('ice',1)-.1,at('iron')+.2));const a=ez(u);CAM(mixA([12.4,3.1,.6],[10.9,2.65,-1.5],a),mixA([TB+.3,2.6,-2.2],[TB+.4,2.35,-2.6],a),42,{blur:11});CAPY=78;}],
// 15 so the valve dumps everything
[at('so')-.1,(t,d,u)=>{const D0=at('valve',1)+.1;HIS(0,{off:1,cut:1,ice:1});HE_(TA,0);mood('pre');LIT=[24,18,14];crack(0);pipeM.map.offset.x=-t*.5;DIN.visible=true;DIN.set(lerp(.62,.16,k(t,at('right'),at('freezes',1)+.25)));tankLevel(1-.85*k(t,D0,at('her',2)));water(t,D0);
  const a=k(t,at('freezes',1)-.1,D0+.5);CAM(mixA([10.9,3.15,.5],[14.9,2.3,4.4],a),mixA([TB+1.2,3.0,-.2],[TB+1.5,2.05,-1.4],a),lerp(40,48,a),{blur:lerp(17,8,a)});CAPY=79;}],
// 16 hers never got cold
[at('her',2)-.1,(t,d,u)=>{HE_(TA,0);HIS(0,{off:1});mood('dawn');LIT=[-22,18,16];idle(t);DIH.visible=true;DIH.set(.8+.015*Math.sin(t*4));PP(GR,t,-2.7,1.2,[[60,'point',{hR:[395,800],hL:[70,560],raw:'hL',eyes:'happy',smile:1,rel:-50,hd:-44}],[at('got',1)+.1,'hips',{eyes:'smug',smirk:1,rel:24,hd:4,brows:.6}]]);
  const a=ez(u);CAM(mixA([-9.0,2.2,1.6],[-7.5,2.2,1.1],a),[-1.9,2.0,.55],44,{blur:15});CAPY=76;}],
// 17 one lever
[at('she',2)-.08,(t,d,u)=>{CAB.visible=true;CAB.L.intensity=12;mood('dawn');LIT=[-20,14,24];const L=k(t,at('pushed')+.02,at('pushed')+.35),x=lerp(-.62,-.24,ez(cl((t-at('in',2)+.15)/.5))),up=ez(cl((t-at('she',2)+.05)/.6));const ca=lerp(-.55,.6,L),cz=lerp(.12,-.12,L),CL=[TC+.1-.47*Math.sin(cz),1.62+1.08+.47*Math.cos(cz)*Math.cos(ca),120.72+.47*Math.cos(cz)*Math.sin(ca)],WC=walkTo(t,at('she',2)-.1,at('in',2)+.2,[TC+.72,118.75],[TC-.26,119.66]);CAB.lv.rotation.set(ca,0,cz);
  PP(GR,t,WC.x,WC.z,[[62,'down',{trav:WC.trav,tw:WC.tw,at:WC.at,hd:-24,eyes:'happy',smile:.8}],[at('in',2)+.1,'down',{hRw:CL,eyes:'smug',smirk:1,rel:44,hd:46}],[at('pushed')-.05,'down',{hRw:CL,eyes:'happy',smile:1,mouth:.7,mouthS:'D',rel:30,hd:12,lean:.13*L,crouch:22*L}]],{y:1.68,s:1.1});
  const a=ez(u);CAM(mixA([TC-.1,3.5,123.5],[TC-.3,3.4,123.1],a),mixA([TC-.3,3.0,119.6],[TC-.38,2.95,119.6],a),50,{blur:12,foc:3.7});CAPY=80;}],
// 18 out with the Christmas train
[at('and',6)-.1,(t,d,u)=>{const z=q=>2.5+5.2*(q-at('and',6))+.5*Math.pow(q-at('and',6),2),zz=z(t);HE_(TC,zz,{xmas:1,gl:2.8});coaches(TC,zz-14.2);HIS(-20,{off:1,ice:1});mood('dawn');LIT=[14,15,26];const P=q=>[TC,z(q)];smoke(0,t,HL,E1,{rate:12,pos:P,s:1.25,dx:.6});smoke(1,t,HL,E2,{rate:11,pos:P,s:1.2,dx:.5});powder(t,TC,zz,6,{h:1.1,a:.42,L:30});dust(t,TC,.4,zz+7,{w:3,d:2,vz:-3,up:.9,s:1,op:.6});cheer(t,[[0,-9.7,25.5],[1,-9.5,27.2],[2,-10.3,23.6],[3,-10.2,29],[5,-9.7,21.8]]);
  const a=ez(u);CAM(mixA([-4.4,1.0,29],[-3.0,1.35,32],a),mixA([-7.2,2.7,zz+5],[-6.9,2.5,zz+5.5],a),48,{blur:9,foc:lerp(29,32,a)-zz-6});CAPY=77;}],
// 19 a shovel and a frozen waterfall
[at('he',1)-.1,(t,d,u)=>{HIS(0,{off:1,ice:1,fall:1});frost(1);HE_(TD,-46+3.2*d,{xmas:1});coaches(TD,-60.2+3.2*d);smoke(0,t,HL,E1,{rate:9});mood('dawn');LIT=[24,17,20];const dg=Math.max(0,Math.sin((t-at('he',1)+.1)*5.2))*(1-ez(cl((t-at('frozen')+.6)/.3)));PP(NG,t,12.15,1.9,[[60,'spade',{eyes:'sad',brow:'sad',smile:-.8,rel:26,hd:14,hR:[478,720-90*dg],crouch:30*dg,lean:.05*dg,tilt:.06*dg}],[at('frozen')-.3,'spade',{eyes:'wide',brow:'sad',smile:-1,rel:-66,hd:-58,look:[-.5,-.1],sweat:1}]],{s:1.12});
  const a=ez(u);CAM(mixA([12.9,1.5,5.2],[14.2,2.1,7.4],a),mixA([11.9,1.4,1.6],[10.7,1.5,.6],a),44,{blur:lerp(16,9,a),foc:lerp(3.4,5.8,a)});CAPY=78;}],
// 20 she passes and leans out
[at('as')-.1,(t,d,u)=>{const T0=at('leaned'),z=q=>{const s=q-T0;return s<0?-5.2+8*s:-5.2+1.1*s+2.3*(1-Math.exp(-3*s));},zz=z(t);HIS(0,{off:1,ice:1,fall:1});frost(1);HE_(TD,zz,{xmas:1,gl:3.2});coaches(TD,zz-14.2);mood('dawn');LIT=[-6,17,26];const P=q=>[TD,z(q)];smoke(0,t,HL,E1,{rate:12,pos:P,s:1.2});smoke(1,t,HL,E2,{rate:11,pos:P,s:1.1});
  powder(t,TD,zz,t<T0?8:2,{h:t<T0?1.3:.7,a:t<T0?.45:.22,L:24});birds(t,at('passed')+.05,PERCH,[-.55,-.5]);const gz=zz+3.35;PP(GR,t,TD-1.56,gz+.2,[[60,'wave',{wave:1,eyes:'happy',smile:1,mouth:.5,rel:-30,hd:-22}],[at('yelled')-.1,'point',{hR:[395,790],hL:[40,400],raw:'hL',eyes:'happy',smile:1,mouthS:'D',mouth:.8,rel:-52,hd:-44,lean:-.1}]],{y:1.98,s:1.06,clip:[new THREE.Plane(new THREE.Vector3(0,1,0),-2.755)],talk:t>at('enjoy',1)-.05&&t<73.4});{const th=.42*ez(cl((t-T0+.35)/.5)),h=(2.755-1.98)/1.06;const bx=GR.pl.position.x,by=GR.pl.position.y-h;GR.pl.rotation.z=th;GR.pl.position.x=bx*Math.cos(th)-by*Math.sin(th);GR.pl.position.y=h+bx*Math.sin(th)+by*Math.cos(th);}GR.sh.visible=false;
  PP(NG,t,11.75,.9,[[60,'spade',{eyes:'wide',brow:'up',rel:62,hd:56,look:[.4,-.4]}],[at('bill',1)-.25,'facepalm',{rel:-12}]],{s:1.1});
  const b=k(t,T0-.1,at('yelled')+.2);CAM(mixA([10.7,2.0,8.6],[10.0,2.6,gz+4.9],b),mixA([12.2,2.2,0],[12.1,2.4,gz],b),lerp(52,46,b),{blur:lerp(8,10,b),foc:lerp(8,5.6,b)});CAPY=82;}],
// 21 would you?
[at('so',1)-.12,(t,d,u)=>{const zz=24+13*d;powder(t,TD,zz-26,13,{h:1.5,a:.4,L:40});HIS(0,{off:1,ice:1,fall:1});frost(1);HE_(TD,zz,{xmas:1,off:1});coaches(TD,zz-14.2);mood('dawn');LIT=[10,16,26];const z=q=>[TD,24+13*(q-at('so',1)+.12)];smoke(0,t,HL,E1,{rate:12,pos:z,s:1.4});smoke(1,t,HL,E2,{rate:11,pos:z,s:1.3});PP(NG,t,11.3,.6,[[60,'spade',{eyes:'sad',brow:'sad',smile:-.7,at:[TD,zz+8]}],[at('would')-.05,'spade',{eyes:'open',brow:'up',smile:-.3,rel:-20,hd:-4,look:[.1,-.2]}]],{s:1.12});
  const a=ez(cl(u*1.05));CAM(mixA([11.2,2.0,-5.0],[10.6,4.4,-9.6],a),mixA([11.6,1.8,6],[12.0,2.6,14],a),50,{blur:lerp(9,5,a),foc:lerp(5.8,10.5,a)});CAPY=84;}],
];
const CUTS=SH.map(s=>s[0]).slice(1);
LK_capInit(words,{size:84});const KEYW=/^(roaring|purpose|fuel|off|christmas|sunrise|silent|ice|clunk|popped|throwing|gallons|water|life|antifreeze|grows|bursts|iron|dumps|cold|lever|waterfall|running)/i;
const ALLP=[...CAST,...EX];
function update(t){
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=i+1<SH.length?SH[i+1][0]:FIN;
  for(let pass=0;pass<2;pass++){HL.visible=NL.visible=BED.visible=FRZ.visible=CAB.visible=false;COACH.forEach(g=>g.visible=false);for(const p of ALLP)p.g.visible=false;CAST.forEach(p=>p.sh.visible=true);for(const g of[...SMK,DST,ZZ])g.forEach(s=>s.visible=false);HLG.forEach(s=>s.visible=false);DIN.visible=DIH.visible=false;frost(0);water(0,1e9);CLK.set(16.2);fxReset();{const g=ez(cl((t-TPOP-.25)/1.5));ICP.visible=g>0;ICP.children.forEach(m=>{m.userData.s0=m.userData.s0||m.scale.clone();m.scale.copy(m.userData.s0).multiplyScalar(.05+.95*g);});}PLT.forEach(l=>l.intensity=0);LIT=null;CAPY=71;
   SH[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();}
  const far=camera.position.x>500;YD.visible=!far;LG.forEach(s=>{s.visible=!far;s.material.opacity=cl(LMPF*.55);});FLK.visible=!far&&!CAB.visible;if(FLK.visible)flakes(t);
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.12;if(w>0){const z=j%3===2;if(z)wz=Math.max(wz,w*w*.2);else{wx=w*w*.2;camera.rotateY((d<0?-1:1)*w*w*.25);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;camera.updateMatrixWorld();
  FARG.position.set(camera.position.x,0,camera.position.z);PU.time.value=t;skyM.uniforms.tm.value=t;
  const d=new THREE.Vector3();camera.getWorldDirection(d);const tx=camera.position.x+d.x*9,tz=camera.position.z+d.z*9,s=LIT||[-24,22,24];sun.position.set(tx+s[0],s[1],tz+s[2]);sun.target.position.set(tx,0,tz);
  if(!far){const L=[...LAMPS].sort((p,q)=>Math.hypot(p[0]-tx,p[2]-tz)-Math.hypot(q[0]-tx,q[2]-tz));PLT.forEach((l,j)=>{l.position.set(L[j][0],L[j][1]-.35,L[j][2]);l.intensity=30*LMPF;});}
  LK_capTick(t,{key:KEYW,y:CAPY});
}
// ---- the 12 surface and light effects
for(const[m,s]of[[TX.ballast,3],[TX.brick,3.5],[TX.wood,2.2],[TX.iron,1.2]])scene.traverse(o=>{const q=o.material;if(q&&!Array.isArray(q)&&q.map&&q.map.image===m.image&&(q.isMeshLambertMaterial||q.isMeshStandardMaterial)&&!q.bumpMap){q.bumpMap=q.map;q.bumpScale=s;q.needsUpdate=true;}});
mirrorMat(PUD.material,{rip:.03,base:.2,ca:.34});ICP.children.forEach(m=>mirrorMat(m.material,{rip:.006,blur:.004,base:.26,ca:.1}));
const ICEM=new Set([ICE]);for(const g of[FALL,NL.ice].filter(Boolean))g.traverse(o=>o.material&&(o.material.isMeshStandardMaterial)&&ICEM.add(o.material));
SURF(scene,m=>m===jetM||m===pipeM||m.map===flowT?null:ICEM.has(m)?'ice':m.transparent||m.alphaTest?null:m===snowM||(m.map&&m.map.image===TX.snow.image)?'snow':m.map&&(m.map.image===TX.ballast.image||m.map.image===TX.brick.image)?'ground':m.userData.kit||m.isMeshStandardMaterial?'paint':'matte');
sun.shadow.radius=3.2;sun.shadow.mapSize.set(4096,4096);for(const P of[...CAST,...EX]){P.pl.castShadow=true;P.sh.material.opacity*=.7;}
window.renderAt=(t,nd)=>{INT.tm.value=FXT.tm.value=t;update(t);{const wet=PUD.visible&&NL.visible&&camera.position.x<500,ice=ICP.visible&&NL.visible&&camera.position.x<500,ind=CAB.visible||camera.position.x>500;SURFtick(t);SU.rC.value.copy(skyM.uniforms.b.value).lerp(skyM.uniforms.c.value,.35);PU.VF.value=ind?0:lerp(.2,.42,cl(skyM.uniforms.st.value+(LMPF>.9?.4:0)));PU.AO.value=ind?.6:.85;SU.cau.value=wet?1:0;SU.cP.value.set(TB+PUD.position.x-1.2,.33,PUD.position.z);if(wet||ice)mirrorRender(.33,[PUD,ICP,FLK]);}if(nd){camera.position.y+=nd;camera.updateMatrixWorld();}renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
Object.assign(sun.shadow.camera,{left:-19,right:19,top:22,bottom:-22,near:1,far:90});sun.shadow.camera.updateProjectionMatrix();PU.EI.value=.5;sun.shadow.normalBias=.07;PU.BLT.value=1.02;PU.BLM.value=.3;scene.fog.near=45;scene.fog.far=330;
const STEPS=(w,a,b,st)=>{const o=[];let n=Math.floor(w(a).trav/st);for(let t=a;t<b;t+=1/60){const k2=Math.floor(w(t).trav/st);if(k2>n){n=k2;o.push([+t.toFixed(2),'step']);}}return o;};
window.CUES=[...STEPS(t=>walkTo(t,1.42,3.75,[-1.8,2.24],[-3.75,5.1]),1.42,3.75,.42),...STEPS(t=>walkTo(t,at('three')-.35,at('three')+1.2,[16.6,-2.4],[12.5,-4.0]),at('three')-.1,at('three')+1.2,.62),...STEPS(t=>walkTo(t,at('she',2)-.1,at('in',2)+.2,[0,0],[1.3,0]),at('she',2),at('in',2)+.2,.42).map(q=>[q[0],'boot']),
 [.24,'rung'],[.44,'rung'],[.64,'rung'],[.84,'rung'],[1.05,'step'],[1.26,'step'],[at('shut')+.02,'lever'],[at('pushed')+.05,'lever'],[at('burning')-.2,'sparkle'],[at("it's")+.15,'tick'],[at('why')+.1,'tick'],[at('full')+.05,'tick'],[at('bottle')+.1,'tick'],[TBURST,'glass'],[at('passed')+.15,'flap'],...CUTS.map(c=>[c,'whoosh']),[.05,'rumble'],[at('all'),'rumble'],[at('her',1)-.2,'rumble'],[at('her',2),'rumble'],[at('and',6)+.3,'rumble'],[TPOP+.3,'gush'],[at('and',4)+.6,'gush'],[at('it',3)+.2,'gush'],[at('valve',1)+.3,'gush'],[at('passed'),'horn'],[at('ice'),'sparkle'],[at('clunk'),'clank'],[TPOP,'pop'],[TPOP+.4,'splash'],[at('and',4)+.3,'splash'],[at('gallons'),'splash'],[TBURST,'thud'],[TBURST+.05,'splash'],[at('crack'),'creak'],[at('iron')-.1,'thud'],[at('valve',1)+.15,'splash'],[at('got',1),'ding'],[at('and',6)+.2,'ding'],[at('bill',1),'pop']];
for(const n of['bg','glow','rays','leak','warm','grade'])document.getElementById(n)?.remove();window.PURE=1;renderer.transmissionResolutionScale=.4;FARG.children[0].renderOrder=50;document.getElementById('stage').style.filter='saturate(1.06)';
window.PUPT=(k,rel,pose,ex)=>{const P=CAST[k];P.g.position.set(0,0,0);camera.position.set(0,1,6);P.lwFix=1.2;prun(P,3.1,[[-9,pose,{rel,...ex}]]);P.lwFix=0;return P.c.toDataURL();};window.STAT=()=>renderer.info.render;window.DBG={scene,renderer,camera,COACH,FRZ,BEAM,RT,THREE,sun};window.ready=true;
