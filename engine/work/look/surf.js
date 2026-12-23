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
