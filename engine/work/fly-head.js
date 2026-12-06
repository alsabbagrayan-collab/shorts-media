import * as THREE from './node_modules/three/build/three.module.js';
import {makeKit} from './kit.js';
// FLY ENGINE (Dec 6): one continuous outdoor world, a camera that travels instead of cutting,
// glossy materials with real reflections, dense grass, depth of field and motion blur.
// Built from work/fly-head.js + the character code of the old engine + work/fly-body.js (see work/build-fly.sh).
const W=1080,H=1920,PI=Math.PI,QS=new URLSearchParams(location.search),FLAT=false;
const words=await (await fetch(QS.get('words')||'words.json')).json();
await document.fonts.load('100px Anton');await document.fonts.load('900 100px Mont');
const clean=w=>w.toLowerCase().replace(/[^a-z0-9']/g,'');
const ph=(s,nth=0)=>{const q=s.split(' ').map(clean);for(let i=0;i<words.length;i++){if(q.every((x,j)=>words[i+j]&&clean(words[i+j].w)===x)){if(nth--===0)return words[i].s;}}throw new Error('phrase '+s);};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=x=>x*x*(3-2*x),k=(t,a,b)=>ez(cl((t-a)/(b-a))),lerp=(a,b,x)=>a+(b-a)*x;
const pop=(t,a,d=.28)=>{const x=cl((t-a)/d);if(x<=0)return 0;const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);};
const bump=(t,a,b)=>k(t,a,a+(b-a)*.35)*(1-k(t,b-(b-a)*.35,b));
const SS=+(QS.get('ss')||1);   // render scale (1 = full 1080x1920)
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:false,preserveDrawingBuffer:true,alpha:true});
renderer.setSize(W,H,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=.82;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(44,W/H,.15,900);
const hemi=new THREE.HemisphereLight(0xcfe4ff,0x7a8a4a,.75);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d2,2.6);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
const TOON_ON=true;
