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
