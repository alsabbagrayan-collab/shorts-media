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
