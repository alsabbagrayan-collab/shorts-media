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
  cyl(rt,rb,h,mat,p,rot,seg=36,open){return this.a(new THREE.CylinderGeometry(rt,rb,h,seg,1,!!open),mat,p,rot);}
  sph(r,mat,p,sc){return this.a(new THREE.SphereGeometry(r,32,22),mat,p,null,sc);}
  rbox(w,h,d,r,mat,p,rot){r=Math.min(r,w/2-.001,h/2-.001,d/2-.001);const s=new THREE.Shape(),x=w/2-r,y=h/2-r;s.moveTo(-x,-h/2);s.lineTo(x,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-y);s.lineTo(w/2,y);s.quadraticCurveTo(w/2,h/2,x,h/2);s.lineTo(-x,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,y);s.lineTo(-w/2,-y);s.quadraticCurveTo(-w/2,-h/2,-x,-h/2);const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:4,curveSegments:6}).translate(0,0,-(d-2*r)/2);g.computeVertexNormals();return this.a(g,mat,p,rot);}
  tor(r,t,mat,p,rot){return this.a(new THREE.TorusGeometry(r,t,14,48),mat,p,rot);}
  lat(pts,mat,p,rot,seg=40){return this.a(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(...q)),seg),mat,p,rot);}
  geos(){return [...this.m].map(([mat,gs])=>[mergeGeometries(gs),mat]);}
  done(P,ink=INK1,noInk=[]){const g=G(P);for(const[geo,mat]of this.geos()){add(g,geo,mat);if(ink&&!noInk.includes(mat)){const o=new THREE.Mesh(geo,ink);g.add(o);}}return g;}}
