// ===== THEMEPARK: a festive night fair. Turning ferris wheel, carousel, roller-coaster with a loop, striped food stalls, string lights, balloons, candy gate, fireworks.
defSet('themepark',{title:'Theme Park',desc:'Festive night fair: bulb-lit ferris wheel turning, carousel horses rising and falling, a looping roller coaster, drop tower, striped food stalls, string lights, balloons, candy gate, fireworks over a violet starry sky.',
 pal:['#2a1650 violet night','#ffc85a bulb gold','#ff6ab4 candy pink','#6af0c8 mint','#e8343a stripe red'],
 mood:{sun:0xb8b4ff,si:.95,sd:[.4,.6,-.6],h:1.05,hc:0x8a7ae0,hg:0x4a3050,fog:0x3a2260,fn:80,ff:520,tint:[1.02,.98,1.04],warm:'rgba(255,150,90,.07)',css:'saturate(1.25) contrast(1.1) brightness(1.08)',leak:0,rays:0},
 sky:{top:0x0c0624,mid:0x2c1660,hor:0x8a4a8e,sun:[.4,-.5,-.6],glow:0,moon:[.35,.42,-.6],moonC:0xe8e2d4,stars:1.25,cl:{c:0x5a4a8a,shade:0x241a44,cover:.22,cover2:.18,speed:.6,scale:1},
  ranges:[{c:0x2a1a44,h:34,r:620,city:1},{c:0x1e1436,h:22,r:560,rough:.6}]},
 weather:null},(S,P)=>{
 const hT=(x,z)=>{const r=Math.hypot(x,z);return r<62?0:Math.pow((r-62)/40,1.4)*3+nz(x,z)*1.2*cl((r-62)/30)+(nz(x*.006+3,z*.006)*9+nz(x*.02,z*.02)*4)*cl((r-180)/160);};
 // ---- ground: paved fairground, grass beyond, trees ringing it
 const paveT=ctex(256,256,(x,w,h)=>{x.fillStyle='#8a8296';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=R(.85,1.1);x.fillStyle=`rgb(${168*v|0},${160*v|0},${178*v|0})`;x.fillRect(i*32+(j%2)*16+1,j*32+1,30,30);}},[1,1]);
 terra(P,{w:1500,d:1500,sx:300,sz:300,h:hT,mat:LM(0xffffff,{vertexColors:true,map:rep(paveT,500,500)}),col:(x,z)=>{const r=Math.hypot(x,z);return r<60?0xd8d0e4:r<64?0x8a8a7a:r<200?0x3a5a3a:0x2e4a36;}});
 // grass carpet outside (covers the paving texture with tufts)
 grass(P,9000,[-140,140,-140,140],hT,()=>[0x3a6a3a,0x4a7a40,0x2f5a38][Math.floor(R(0,3))],{skip:(x,z)=>Math.hypot(x,z)<65});
 trees(P,Array.from({length:520},()=>{const a=R(0,6.3),r=R(70,320),x=Math.cos(a)*r,z=Math.sin(a)*r;return[x,hT(x,z)-.2,z,R(1,2.2),R(0,6),[0x3f7a52,0x4a8a58,0x356a4e][Math.floor(R(0,3))]];}));
 // ---- glowing bulbs: one Points cloud per parent (core + halo, optional chase/twinkle)
 const bulbT=ctex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.13,'rgba(255,255,255,1)');g.addColorStop(.2,'rgba(255,255,255,.45)');g.addColorStop(.5,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
 const ptsU={t:{value:0},map:{value:bulbT}},PTS=[];
 const mkPts=(par,L,o={})=>{const n=L.length,pos=new Float32Array(n*3),col=new Float32Array(n*3),sz=new Float32Array(n),ph=new Float32Array(n),c=new THREE.Color();L.forEach((q,i)=>{pos.set([q[0],q[1],q[2]],i*3);c.setHex(q[3]);col.set([c.r,c.g,c.b],i*3);sz[i]=q[4]||.5;ph[i]=q[5]||0;});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('col',new THREE.BufferAttribute(col,3));g.setAttribute('sz',new THREE.BufferAttribute(sz,1));g.setAttribute('ph',new THREE.BufferAttribute(ph,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...ptsU,ch:{value:o.chase||0},tw:{value:o.tw??.15}},
   vertexShader:'attribute vec3 col;attribute float sz,ph;uniform float t,ch,tw;varying vec3 vc;varying float va;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=sz*2600./max(-mv.z,.4);vc=col;float c=ch>0.?(.25+.75*step(.5,fract(ph-t*ch))):1.;va=c*(1.-tw+tw*sin(t*3.+ph*40.));}',
   fragmentShader:'uniform sampler2D map;varying vec3 vc;varying float va;void main(){vec4 x=texture2D(map,gl_PointCoord);float core=smoothstep(.55,.95,x.a);gl_FragColor=vec4(mix(vc*1.2,vec3(1.,.97,.9),core)*x.a*va,1.);}'});
  const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=3;par.add(p);PTS.push(m);return p;};
 const BC=[0xffc85a,0xff6ab4,0x6af0c8,0xffe9a0,0x8ac8ff];
 const pools=[];const poolT=ctex(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.5,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);});
 const pool=(x,z,r,c,op=.35)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(r*2,r*2).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:poolT,color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));m.position.set(x,hT(x,z)+.03,z);m.renderOrder=2;P.add(m);pools.push(m);};
 const stripeT=(a,b,n=8,dir=0)=>ctex(128,128,(x,w,h)=>{for(let i=0;i<n;i++){x.fillStyle=i%2?b:a;if(dir)x.fillRect(0,i*h/n,w,h/n);else x.fillRect(i*w/n,0,w/n,h);}});
 const wht=GL(0xfff6f0,.35),red=GL(0xe8343a,.3),pink=GL(0xff6ab4,.3),mint=GL(0x6af0c8,.3),gold=GL(0xffc85a,.25,.6),blu=GL(0x4a6ae8,.3),pur=GL(0x8a4ae0,.3),met=GL(0xc8c8d8,.25,.7),dk=GL(0x2a2440,.5,.2);
 const CANDY=[red,pink,mint,gold,blu,pur];
 // ---- FERRIS WHEEL
 const FZ=-34,FH=17,FR=14.5,fw=new Bld(),fb=new Bld();
 for(const s of[-1,1]){for(const k of[-1,1])fb.cyl(.35,.45,FH*1.12,wht,[k*7.2,FH/2,FZ+s*3],[0,0,k*.42],12);fb.box(.4,.4,6.4,wht,[0,FH,FZ]);}fb.cyl(.9,.9,7,met,[0,FH,FZ],[PI/2,0,0],16);
 fb.box(18,.8,10,dk,[0,.4,FZ]);fb.box(6,.8,3,pink,[0,.4,FZ+6.5]);for(let i=0;i<5;i++)fb.box(5.4-i*.6,.25,.7,LM(0x9a90a8),[0,.12,FZ+8.3+i*.7]);fb.done(P,INK1);
 const wheel=G(P,[0,FH,FZ]),FL=[];for(const s of[-1.4,1.4]){fw.tor(FR,.22,red,[0,0,s],[0,0,0]);fw.tor(FR*.62,.14,wht,[0,0,s],[0,0,0]);for(let i=0;i<16;i++){const a=i/16*2*PI;fw.cyl(.08,.08,FR,wht,[Math.cos(a)*FR/2,Math.sin(a)*FR/2,s],[0,0,a-PI/2],6);}}
 for(let i=0;i<16;i++){const a=i/16*2*PI;fw.cyl(.07,.07,2.8,met,[Math.cos(a)*FR,Math.sin(a)*FR,0],[PI/2,0,0],6);}
 for(let i=0;i<96;i++){const a=i/96*2*PI;for(const s of[-1.4,1.4])FL.push([Math.cos(a)*FR,Math.sin(a)*FR,s+Math.sign(s)*.25,BC[(i>>2)%5],.42,i/12]);}
 for(let i=0;i<16;i++){const a=i/16*2*PI;for(let k=1;k<7;k++)FL.push([Math.cos(a)*FR*k/7,Math.sin(a)*FR*k/7,1.65,0xffe9a0,.32,k/7+i*.05]);}
 fw.done(wheel,INK1);mkPts(wheel,FL,{chase:.5,tw:.1});
 const gond=[];for(let i=0;i<16;i++){const g=new Bld(),c=CANDY[i%6];g.cyl(.9,1,1.5,c,[0,-1.7,0],null,12);g.cyl(1.1,1.1,.15,wht,[0,-.9,0],null,12);g.a(new THREE.ConeGeometry(1.15,.7,12),c,[0,-.5,0]);g.cyl(.05,.05,.9,met,[0,-.1,0]);g.box(1.2,.5,.06,new THREE.MeshBasicMaterial({color:0xffe0a0}),[0,-1.5,1.0]);
  const gg=g.done(P,INK1);gg.u=i/16*2*PI;gond.push(gg);}
 pool(0,FZ+4,16,0xff8ad0,.3);
 // ---- CAROUSEL
 const CX=-24,CZ=-2,car=G(P,[CX,0,CZ]),cb=new Bld(),canT=stripeT('#e8343a','#fff4e8',16);
 cb.cyl(7.2,7.4,.6,gold,[0,.3,0],null,40);cb.cyl(7,7,.08,LM(0xffffff,{map:rep(TXS.plank,3,3)}),[0,.64,0],null,40);cb.lat([[0,0],[1.95,0],[1.95,.32],[1.6,.45],[1.45,.8],[1.2,1.05],[1.2,4.15],[1.5,4.35],[1.7,4.75],[1.7,5.05],[1.3,5.2],[0,5.2]],GL(0xff8ac8,.25),[0,.62,0],null,32);for(let i=0;i<12;i++){const a=i/12*2*PI,c=Math.cos(a),sn=Math.sin(a);cb.box(.5,2.6,.05,GL(0xe8f4ff,.05,.95),[c*1.22,3.4,sn*1.22],[0,-a+PI/2,0]);cb.box(.07,2.8,.09,gold,[Math.cos(a+PI/12)*1.23,3.4,Math.sin(a+PI/12)*1.23],[0,-a+PI/2,0]);cb.sph(.12,i%2?mint:gold,[c*1.3,4.95,sn*1.3]);}for(const y of[1.95,4.75])cb.tor(1.25,.08,gold,[0,y,0],[PI/2,0,0]);for(const y of[1.05,5.55])cb.tor(1.72,.1,gold,[0,y,0],[PI/2,0,0]);
 cb.a(new THREE.ConeGeometry(8,3,32,1,true),LM(0xffffff,{map:canT,side:THREE.DoubleSide}),[0,7.4,0]);cb.cyl(8.05,8.05,.9,pink,[0,5.85,0],null,40,true);for(let i=0;i<32;i++){const a=i/32*2*PI;cb.sph(.42,i%2?gold:pink,[Math.cos(a)*8,5.4,Math.sin(a)*8],[1,.8,.3]);}
 cb.sph(.6,gold,[0,9.1,0]);cb.cyl(.05,.05,1.4,met,[0,9.8,0]);cb.a(new THREE.ConeGeometry(.5,.9,4),pink,[0,10.8,0]);cb.done(car,INK1);
 const CL=[];for(let i=0;i<64;i++){const a=i/64*2*PI;CL.push([Math.cos(a)*8.1,5.85,Math.sin(a)*8.1,BC[i%5],.4,i/8]);}for(let i=0;i<24;i++){const a=i/24*2*PI;for(let k=1;k<4;k++)CL.push([Math.cos(a)*8*(1-k/4),5.9+3*k/4,Math.sin(a)*8*(1-k/4),0xffe9a0,.32,k/4]);}for(let i=0;i<24;i++){const a=i/24*2*PI;CL.push([Math.cos(a)*1.78,5.6,Math.sin(a)*1.78,BC[i%5],.3,i/6],[Math.cos(a)*1.98,1.05,Math.sin(a)*1.98,0xffe9a0,.3,i/6]);}mkPts(car,CL,{chase:.8,tw:.1});
 const horses=[];const mkHorseOld=(c,m)=>{const h=new Bld(),bd=GL(c,.25),mn=GL(m,.3);h.sph(.5,bd,[0,0,0],[1.6,.85,.75]);h.cyl(.16,.22,.8,bd,[.75,.4,0],[0,0,-.7],10);h.sph(.24,bd,[1.08,.75,0],[1.4,.8,.8]);h.box(.5,.2,.08,mn,[.85,.65,0],[0,0,-.7]);
  for(const [x,z,rx] of[[.45,.18,.5],[.45,-.18,-.2],[-.45,.18,-.4],[-.45,-.18,.3]])h.cyl(.07,.06,.8,bd,[x,-.5,z],[0,0,rx],8);h.box(.5,.08,.62,GL(0xe8343a,.3),[-.05,.42,0]);h.cyl(.05,.12,.5,mn,[-.85,.05,0],[0,0,-1],8);h.cyl(.04,.04,5,gold,[0,.3,0],null,8);return h;};
 const mkHorse=(c,m)=>{const h=new Bld(),bd=GL(c,.28),mn=GL(m,.3),hf=GL(0xffc85a,.25,.6),ey=GL(0x1a1420,.3),es=(mt,p,sc,rot)=>h.a(new THREE.SphereGeometry(1,16,12),mt,p,rot,sc);
  es(bd,[0,0,0],[.72,.36,.32]);es(bd,[.5,.06,0],[.36,.38,.31]);es(bd,[-.5,.04,0],[.36,.36,.32]);
  h.cyl(.15,.22,.78,bd,[.86,.42,0],[0,0,-.62],12);es(bd,[1.16,.78,0],[.3,.16,.14],[0,0,-.55]);es(bd,[1.36,.62,0],[.14,.12,.12]);
  for(const sd of[-1,1]){h.a(new THREE.ConeGeometry(.05,.2,6),bd,[1.02,1.0,sd*.07],[sd*.2,0,.25]);h.sph(.035,ey,[1.22,.84,sd*.12]);h.sph(.02,ey,[1.47,.62,sd*.06]);}
  for(let k=0;k<7;k++){const u=k/6;es(mn,[.6+u*.48,.46+u*.5,0],[.11,.13,.05],[0,0,-.6]);}
  es(mn,[-.82,.08,0],[.16,.1,.08],[0,0,.5]);es(mn,[-.98,-.12,0],[.14,.18,.07],[0,0,.3]);es(mn,[-1.04,-.36,0],[.1,.16,.06]);
  const seg=(p,d,L,r0,r1,mt)=>{const n=Math.hypot(d[0],d[1]);d=[d[0]/n,d[1]/n];h.cyl(r1,r0,L,mt,[p[0]+d[0]*L/2,p[1]+d[1]*L/2,p[2]],[0,0,Math.atan2(-d[0],d[1])],8);return[p[0]+d[0]*L,p[1]+d[1]*L,p[2]];};
  for(const sd of[-1,1]){let e=seg([.55,-.2,sd*.14],[.75,-.65],.42,.08,.07,bd);e=seg(e,[-.35,-.9],.36,.07,.055,bd);es(hf,e,[.07,.05,.07]);
   e=seg([-.55,-.2,sd*.14],[-.35,-.9],.42,.09,.07,bd);e=seg(e,[-.9,-.4],.36,.07,.055,bd);es(hf,e,[.07,.05,.07]);}
  es(GL(0xe8343a,.3),[0,.33,0],[.3,.09,.34]);h.box(.5,.04,.7,hf,[0,.3,0]);h.box(.42,.06,.62,GL(0x4a6ae8,.3),[0,.27,0]);for(const sd of[-1,1])h.tor(.06,.015,hf,[0,-.2,sd*.36],[0,PI/2,0]);
  h.tor(.13,.02,hf,[1.32,.66,0],[0,PI/2,0]);h.cyl(.13,.15,.12,hf,[0,.4,0],null,12);h.cyl(.15,.12,.1,hf,[0,-.37,0],null,12);h.tor(.11,.03,hf,[0,.47,0],[PI/2,0,0]);return h;};
 {const pb=new Bld();for(let i=0;i<12;i++){const a=i/12*2*PI,r=i%2?5.4:3.6;pb.cyl(.075,.075,5.2,gold,[Math.cos(a)*r,3.24,Math.sin(a)*r],null,10);pb.cyl(.11,.11,.12,gold,[Math.cos(a)*r,.72,Math.sin(a)*r],null,10);pb.cyl(.11,.11,.12,gold,[Math.cos(a)*r,5.75,Math.sin(a)*r],null,10);}pb.done(car,INK1);}
 for(let i=0;i<12;i++){const a=i/12*2*PI,r=i%2?5.4:3.6;const hb=mkHorse([0xfff6f0,0xffd8ec,0xd8fff0,0xffe9b0][i%4],[0xff6ab4,0x6af0c8,0xffc85a,0x8a4ae0][i%4]);const g=hb.done(car,INK1);g.position.set(Math.cos(a)*r,2,Math.sin(a)*r);g.rotation.y=-a-PI/2;g.u=[i,a];horses.push(g);}
 pool(CX,CZ,13,0xffc870,.35);
 // ---- ROLLER COASTER with a loop
 const LX=46,LZ=-20;const cps=[[24,3,-8],[34,3,-12],[LX-6,3.2,LZ],[LX,3,LZ],[LX+5,5.5,LZ+.4],[LX+6.2,9,LZ+.8],[LX+4.2,13.4,LZ+1.2],[LX,15,LZ+1.6],[LX-4.2,13.4,LZ+2],[LX-6.2,9,LZ+2.4],[LX-5,5.5,LZ+2.8],[LX,3,LZ+3.2],[LX+8,3.2,LZ+3.6],[64,6,-20],[70,14,-34],[64,20,-48],[50,18,-56],[36,9,-58],[26,6,-50],[30,12,-40],[22,8,-26],[18,4,-14]].map(q=>new THREE.Vector3(...q));
 const curve=new THREE.CatmullRomCurve3(cps,true,'centripetal');const NS=900,TP=[],TT=[],TS=[],TN=[];for(let i=0;i<NS;i++){TP.push(curve.getPointAt(i/NS));TT.push(curve.getTangentAt(i/NS));}
 {let s=new THREE.Vector3().crossVectors(TT[0],new THREE.Vector3(0,1,0)).normalize();for(let i=0;i<NS;i++){const T=TT[i];s.addScaledVector(T,-s.dot(T)).normalize();if(Math.abs(T.y)<.5){const hp=new THREE.Vector3(-T.z,0,T.x).normalize();if(hp.dot(s)<0)hp.negate();s.lerp(hp,.08).normalize();}TS.push(s.clone());TN.push(new THREE.Vector3().crossVectors(s,T).normalize());}}
 const rail=(off,dn,r,mat)=>{const pts=TP.map((p,i)=>p.clone().addScaledVector(TS[i],off).addScaledVector(TN[i],dn));const c=new THREE.CatmullRomCurve3(pts,true);const m=add(P,new THREE.TubeGeometry(c,NS,r,6,true),mat);return m;};
 const railM=GL(0xff3a6a,.25,.3);rail(.55,0,.09,railM);rail(-.55,0,.09,railM);rail(0,-.38,.16,GL(0xffc85a,.3,.3));
 {const tie=new THREE.BoxGeometry(1.3,.08,.16),M=new THREE.Matrix4(),L=[];for(let i=0;i<NS;i+=3)L.push(i);const im=new THREE.InstancedMesh(tie,dk,L.length);L.forEach((i,k)=>{M.makeBasis(TS[i],TN[i],TT[i]);M.setPosition(TP[i].clone().addScaledVector(TN[i],-.12));im.setMatrixAt(k,M);});im.castShadow=true;P.add(im);}
 const sp=new Bld(),TL=[];for(let i=0;i<NS;i+=14){const p=TP[i],n=TN[i];if(n.y<.6||p.y<1.6)continue;const y0=hT(p.x,p.z),q=p.clone().addScaledVector(n,-.45);sp.cyl(.2,.24,q.y-y0,wht,[q.x,(q.y+y0)/2,q.z],null,8);sp.cyl(.45,.5,.3,dk,[q.x,y0+.15,q.z],null,8);}
 for(const s of[-1,1])sp.cyl(.25,.28,9,wht,[LX+s*7,4.5,LZ+1.6],null,8);sp.box(14.4,.3,.3,wht,[LX,9,LZ+1.6]);
 for(let i=0;i<NS;i+=6)TL.push([TP[i].x+TS[i].x*.75,TP[i].y+TS[i].y*.75,TP[i].z+TS[i].z*.75,BC[(i/6|0)%5],.38,i/NS*30],[TP[i].x-TS[i].x*.75,TP[i].y-TS[i].y*.75,TP[i].z-TS[i].z*.75,BC[(i/6+2|0)%5],.38,i/NS*30]);
 // station
 sp.box(10,.4,4,dk,[22,2.6,-10],[0,.35,0]);for(const [x,z] of[[18,-12],[26,-7],[18,-8],[26,-11]])sp.cyl(.15,.15,3.6,wht,[x,4.3,z]);sp.box(11,.25,5.5,LM(0xffffff,{map:stripeT('#ff6ab4','#fff4e8',10)}),[22,6.2,-10],[0,.35,0]);sp.done(P,INK1);mkPts(P,TL,{chase:.35,tw:.1});
 const train=[];for(let k=0;k<4;k++){const c=new Bld(),cc=[0xffc85a,0x6af0c8,0xff6ab4,0x8a4ae0][k];c.box(1.3,.55,1.6,GL(cc,.25),[0,.35,0]);c.box(1.3,.5,.18,GL(cc,.25),[0,.75,.7]);c.box(1.2,.2,.2,GL(0x222,.4),[0,.68,-.2]);if(!k)c.sph(.5,GL(cc,.25),[0,.45,.95],[1.25,.7,.8]);for(const x of[-.55,.55])c.cyl(.12,.12,.12,dk,[x,0,.5],[0,0,PI/2],8);train.push(c.done(P,INK1));}
 // ---- DROP TOWER
 const DX=-40,DZ=-38,dt=new Bld();dt.cyl(1.2,1.2,44,wht,[DX,22,DZ],null,16);dt.cyl(2.2,2.6,3,pur,[DX,1.5,DZ],null,16);for(let i=0;i<22;i++)dt.cyl(1.25,1.25,.3,i%2?pink:mint,[DX,2+i*2,DZ],null,16);dt.cyl(3,3,1.5,gold,[DX,44.5,DZ],null,20);dt.a(new THREE.ConeGeometry(2.2,3,20),red,[DX,46.8,DZ]);dt.cyl(5,5.6,1.2,dk,[DX,.6,DZ],null,24);dt.done(P,INK1);
 const ringG=G(P,[DX,10,DZ]);{const r=new Bld();r.tor(2.6,.35,gold,[0,0,0],[PI/2,0,0]);for(let i=0;i<10;i++){const a=i/10*2*PI;r.box(.8,1,.7,CANDY[i%6],[Math.cos(a)*2.9,-.4,Math.sin(a)*2.9],[0,-a,0]);}r.done(ringG,INK1);}
 {const L=[];for(let i=0;i<60;i++){const a=i/60*2*PI*6;L.push([DX+Math.cos(a)*1.45,1+i*.72,DZ+Math.sin(a)*1.45,BC[i%5],.4,i/60]);}for(let i=0;i<24;i++){const a=i/24*2*PI;L.push([DX+Math.cos(a)*3.05,44.5,DZ+Math.sin(a)*3.05,0xffe9a0,.45,i/24]);}mkPts(P,L,{chase:1.2,tw:.1});}
 pool(DX,DZ,9,0x8ac8ff,.3);
 // ---- FOOD STALLS with striped awnings, lit fronts and giant treats on top
 const st=new Bld(),SL=[],awn=[['#e8343a','#fff4e8'],['#ff6ab4','#fff4e8'],['#2ab89a','#fff4e8'],['#4a6ae8','#ffe9a0'],['#8a4ae0','#fff4e8']].map(([a,c])=>LM(0xffffff,{map:stripeT(a,c,10),side:THREE.DoubleSide}));
 const litF=new THREE.MeshBasicMaterial({color:0xffe0a8});const treat=(k,Q)=>{if(k===0){st.a(new THREE.ConeGeometry(.6,1.6,14),gold,Q(0,.8,0),[PI,0,0]);st.sph(.65,pink,Q(0,1.9,0));st.sph(.12,red,Q(0,2.6,0));}
  else if(k===1){st.tor(.7,.32,GL(0xffb0d8,.25),Q(0,1.2,0),[0,0,0]);st.tor(.7,.33,GL(0xc89060,.4),Q(0,1.2,-.05),[0,0,0]);}else if(k===2){st.cyl(.7,.5,1.2,LM(0xffffff,{map:stripeT('#e8343a','#ffffff',8)}),Q(0,.6,0));for(let i=0;i<9;i++)st.sph(.25,GL(0xfff0c0,.5),Q(R(-.4,.4),1.3+R(0,.3),R(-.4,.4)));}
  else if(k===3){st.cyl(.04,.04,1.6,wht,Q(0,.8,0));st.sph(.75,GL(0xff9ad8,.5),Q(0,1.9,0),[1,.9,1]);}else{st.sph(.7,red,Q(0,1.2,0));st.cyl(.04,.04,.8,GL(0x6a4a2a,.5),Q(0,1.9,0));st.sph(.2,GL(0x4ab84a,.4),Q(.2,1.9,0),[1.4,.4,.8]);}};
 const SIGN=['ICE CREAM','DONUTS','POPCORN','CANDY FLOSS','TOFFEE APPLES'].map((w,k)=>new THREE.MeshBasicMaterial({color:0xe8e0e0,map:ctex(512,128,(x,W,H)=>{x.fillStyle=['#e8343a','#ff6ab4','#2ab89a','#8a4ae0','#4a6ae8'][k];x.fillRect(0,0,W,H);x.fillStyle='#fff4e8';x.fillRect(8,8,W-16,H-16);x.fillStyle=['#e8343a','#ff6ab4','#2ab89a','#8a4ae0','#4a6ae8'][k];x.fillRect(16,16,W-32,H-32);
   for(let i=0;i<26;i++){x.fillStyle='#ffe9a0';x.beginPath();x.arc(20+i*(W-40)/25,12,5,0,7);x.fill();x.beginPath();x.arc(20+i*(W-40)/25,H-12,5,0,7);x.fill();}
   for(let i=0;i<5;i++){const cx=W/2+(i-2)*78;x.fillStyle='#2a1650';x.beginPath();x.arc(cx,H/2+2,27,0,7);x.fill();x.fillStyle=['#fff8e0','#ffe9a0','#fff8e0','#ffd0e8','#fff8e0'][i];x.beginPath();x.arc(cx,H/2+2,21,0,7);x.fill();}})}));
 const backM=['#ffd0e0','#c8f4e8','#fff0b8','#d8c8ff','#c8dcff'].map(c=>LM(0xffffff,{map:stripeT(c,'#fff8f0',12)}));
 const stalls=[];for(let i=0;i<5;i++)for(const sd of[-1,1])stalls.push([sd*7.5,33-i*5.6,-sd*PI/2]);
 stalls.push([-44,-10,PI/2],[-46,4,PI/2-.2],[10,-52,0],[-12,-54,.1],[30,6,-PI/2-.4]);
 stalls.forEach(([x,z,ry],i)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,h,d)=>[x+a*c+d*s,h,z-a*s+d*c];const W=4.4;st.box(W,1.1,1.2,CANDY[i%6],Q(0,.55,.9),[0,ry,0]);st.box(W+.2,.1,1.4,wht,Q(0,1.15,.9),[0,ry,0]);st.box(W,3,.2,litF,Q(0,1.6,-1.1),[0,ry,0]);
  st.box(W,3.6,2.6,backM[i%5],Q(0,1.8,-2.4),[0,ry,0]);st.box(W+.1,.3,2.7,CANDY[(i+1)%6],Q(0,.15,-2.4),[0,ry,0]);for(const sd of[-1,1])st.box(.9,1.4,.08,[pink,mint,gold,blu][(i+(sd>0?1:0))%4],Q(sd*1.2,1.6,-3.72),[0,ry,0]);st.box(2.2,1,.06,wht,Q(0,2.6,-3.72),[0,ry,0]);for(const sd of[-1,1])st.box(.15,3.4,2.4,backM[(i+2)%5],Q(sd*W/2,1.7,0),[0,ry,0]);st.box(W+.2,.25,3,wht,Q(0,3.45,-.4),[0,ry,0]);
  st.box(W+.6,.06,2.4,awn[i%5],Q(0,3.45,1.9),[-.35,ry,0]);for(let k=0;k<7;k++)st.cyl(.18,.18,.06,awn[i%5],Q(-W/2+.4+k*(W-.8)/6,3.0,3.05),[PI/2,ry,0],10);
  for(let k=0;k<4;k++)st.box(.7,.5,.06,[pink,mint,gold,blu][(k+i)%4],Q(-1.4+k*.95,2.6,-.98),[0,ry,0]);for(let k=0;k<3;k++)st.cyl(.18,.15,.3,CANDY[(k+i)%6],Q(-1+k,1.35,.9),[0,ry,0],10);treat(i%5,(a,h,d)=>Q(a,h+3.6,d-.6));st.box(W*.86,.8,.1,SIGN[i%5],Q(0,4.05,.95),[0,ry,0]);for(const sd of[-1,1])st.box(.08,.9,.08,dk,Q(sd*W*.4,3.75,.95),[0,ry,0]);
  for(let k=0;k<9;k++)SL.push([...Q(-W/2+.2+k*(W-.4)/8,3.0,3.15),BC[(k+i)%5],.38,k/9]);
  // balloons tied to the stall
  for(let k=0;k<3;k++){const p=Q(W/2+.4,0,1.4),h=R(3.2,4.4);st.cyl(.01,.01,h,LM(0xffffff),[p[0],h/2,p[2]]);st.sph(.38,GL([0xff3a5a,0x4ab0ff,0xffd84a,0xff6ab4,0x6af0c8][(i+k)%5],.15),[p[0]+R(-.4,.4),h+.4,p[2]+R(-.4,.4)],[1,1.18,1]);}
  pool(...[Q(0,0,2)[0],Q(0,0,2)[2]],5.5,0xffd8a0,.4);});
 st.done(P,INK1,[litF,...SIGN]);mkPts(P,SL,{tw:.2});
 // ---- CANDY GATE at the entrance
 const GZ=48,gt=new Bld(),spT=LM(0xffffff,{map:stripeT('#ff6ab4','#fff4f8',8,1)}),spT2=LM(0xffffff,{map:stripeT('#6af0c8','#fff4f8',8,1)});
 for(const s of[-1,1]){gt.cyl(1,1.15,10,s<0?spT:spT2,[s*8,5,GZ],[0,0,0],20);gt.cyl(1.5,1.5,.6,gold,[s*8,10.3,GZ],null,20);gt.sph(1.3,s<0?mint:pink,[s*8,11.8,GZ]);gt.a(new THREE.ConeGeometry(.5,1.4,12),gold,[s*8,13.6,GZ]);gt.box(3,1.2,3,pur,[s*8,.6,GZ]);}
 const archC=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-8,9.6,GZ),new THREE.Vector3(0,16,GZ),new THREE.Vector3(8,9.6,GZ));gt.a(new THREE.TubeGeometry(archC,40,.6,10),pink,[0,0,0]);gt.a(new THREE.TubeGeometry(archC,40,.3,8),gold,[0,0,-.6]);
 {const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*2*PI+PI/2,r=i%2?.8:1.8;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r);}gt.a(new THREE.ExtrudeGeometry(sh,{depth:.4,bevelEnabled:true,bevelSize:.1,bevelThickness:.1,bevelSegments:1}).translate(0,0,-.2),gold,[0,14.6,GZ]);}
 for(let i=0;i<14;i++){const x=-40+i*6;if(Math.abs(x)<10)continue;gt.box(5.6,1.2,.15,i%2?pink:mint,[x,1.6,GZ],null);gt.cyl(.12,.12,2.2,wht,[x+2.8,1.1,GZ]);gt.sph(.2,gold,[x+2.8,2.3,GZ]);}
 gt.done(P,INK1);{const L=[];for(let i=0;i<=30;i++){const p=archC.getPoint(i/30);L.push([p.x,p.y,p.z+.65,BC[i%5],.45,i/30]);}for(const s of[-1,1])for(let i=0;i<14;i++){const a=i*1.1;L.push([s*8+Math.cos(a)*1.17,.5+i*.7,GZ+Math.sin(a)*1.17,0xffe9a0,.35,i/14]);}mkPts(P,L,{chase:.7});}
 pool(0,GZ-3,12,0xff9ad8,.35);
 // ---- entrance plaza: ticket booths, queue posts with ropes, a balloon seller, planters
 {const eb=new Bld(),EL=[],TK=new THREE.MeshBasicMaterial({color:0xe8e0e0,map:ctex(256,96,(x,W,H)=>{x.fillStyle='#ff6ab4';x.fillRect(0,0,W,H);x.fillStyle='#fff4e8';x.fillRect(6,6,W-12,H-12);x.fillStyle='#2a1650';for(let i=0;i<3;i++){x.beginPath();x.roundRect(40+i*62,24,44,48,8);x.fill();}})});
  for(const sd of[-1,1]){const x=sd*5.2,z=57;eb.box(2.4,2.4,2,sd<0?backM[0]:backM[3],[x,1.2,z]);eb.box(1.6,.9,.06,new THREE.MeshBasicMaterial({color:0xffe0a8}),[x,1.6,z+1.02]);eb.box(2.6,.12,.5,wht,[x,1.05,z+1.2]);eb.box(2.8,.2,2.4,sd<0?pink:mint,[x,2.5,z]);
   eb.a(new THREE.ConeGeometry(1.9,1.2,4),sd<0?mint:pink,[x,3.2,z],[0,PI/4,0]);eb.sph(.25,gold,[x,3.95,z]);eb.box(2,.6,.08,TK,[x,2.95,z+1.25]);EL.push([x-1.2,2.4,z+1.22,0xffe9a0,.3,0],[x+1.2,2.4,z+1.22,0xffe9a0,.3,.5]);pool(x,z+2,4,0xffd8a0,.35);
   for(let k=0;k<6;k++){const pz=52+k*1.8,px=sd*2.6;eb.cyl(.06,.08,1,gold,[px,.5,pz]);eb.cyl(.16,.18,.08,gold,[px,.04,pz]);eb.sph(.09,gold,[px,1.04,pz]);if(k<5)for(let q=1;q<8;q++){const u=q/8;eb.sph(.045,red,[px,.92-Math.sin(u*PI)*.25,pz+u*1.8]);}}
   for(const pz of[62,46.5])eb.cyl(.9,.8,.7,LM(0xd8d0e4,{map:TX.stone}),[sd*9.5,.35,pz],null,16);}
  {const x=-3.2,z=55;eb.box(1.4,.8,.8,red,[x,.6,z]);for(const sx of[-.5,.5])eb.cyl(.25,.25,.1,dk,[x+sx,.25,z+.42],[PI/2,0,0],12);eb.cyl(.03,.03,1.6,wht,[x,1.8,z]);
   for(let k=0;k<9;k++){const a=k/9*2*PI,r=R(.3,.7),h=R(3,3.9);eb.cyl(.008,.008,h-1,LM(0xffffff),[x+Math.cos(a)*r*.5,.5+h/2+.5,z+Math.sin(a)*r*.5],[Math.sin(a)*.12,0,-Math.cos(a)*.12]);eb.a(new THREE.SphereGeometry(.34,14,10),GL([0xff3a5a,0x4ab0ff,0xffd84a,0xff6ab4,0x6af0c8,0xb070ff][k%6],.15),[x+Math.cos(a)*r,h+.6,z+Math.sin(a)*r],null,[1,1.18,1]);}}
  {const x=3,z=54;eb.cyl(1.6,1.7,.45,LM(0xd8d0e4,{map:TX.stone}),[x,.22,z],null,20);eb.cyl(1.5,1.5,.06,LM(0x3a5a3a),[x,.46,z],null,20);for(let q=0;q<26;q++){const a=q*.9,r=R(.2,1.35);eb.sph(.16,[pink,gold,GL(0xffffff,.4),red,pur][q%5],[x+Math.cos(a)*r,.6,z+Math.sin(a)*r]);}
   eb.a(new THREE.TorusGeometry(.9,.12,10,24),pink,[x,1.9,z],[0,.4,0]);eb.a(new THREE.TorusGeometry(.9,.06,8,24),gold,[x,1.9,z],[0,.4,0]);eb.cyl(.06,.06,1.6,gold,[x,1.25,z]);EL.push([x,2.95,z,0xffc85a,.45,0]);}
 eb.done(P,INK1,[TK]);mkPts(P,EL,{tw:.2});trees(P,[-9.5,9.5].flatMap(x=>[[x,.7,62,.7,R(0,6),0x3a6a4a],[x,.7,46.5,.7,R(0,6),0x3a6a4a]]));}
 // ---- plaza dressing in the open paving: parasol tables, benches, flower planters, game booths
 {const CAMP=[[-1.5,61],[0,50],[-2.5,40],[2.5,20],[CX+16,CZ+10],[CX+13,CZ+5],[7,FZ+16],[4,FZ+12],[LX-10,LZ+18],[LX+4,LZ+16],[DX+20,DZ+24],[DX+17,DZ+21]];
  const busy=(x,z,r)=>Math.hypot(x,z-FZ)<13+r||Math.hypot(x-CX,z-CZ)<10+r||(x>14&&z<-2)||Math.hypot(x-DX,z-DZ)<7+r||stalls.some(([a,b])=>Math.hypot(x-a,z-b)<5+r)||Math.hypot(x-28,z-24)<9+r||Math.hypot(x,z-8)<6+r||z>43||(Math.abs(x)<10.5&&z>5&&z<37)||Math.hypot(x,z)>54||CAMP.some(([a,b])=>Math.hypot(x-a,z-b)<3.5+r)||Math.abs(Math.hypot(x-CX,z-CZ)-19)<2.5;
  const pd=new Bld(),wdM=LM(0xc8a070,{map:TX.wood}),PS=[],placed=[];const parT=[0,1,2,3,4].map(k=>LM(0xffffff,{map:stripeT(['#e8343a','#ff6ab4','#2ab89a','#4a6ae8','#ffb43a'][k],'#fff4e8',2),side:THREE.DoubleSide}));
  for(let n=0;n<700&&placed.length<75;n++){const x=R(-54,54),z=R(-54,43),k=rnd(),rr=k<.15?3:2;if(busy(x,z,rr)||placed.some(([a,b])=>Math.hypot(x-a,z-b)<rr+2.6))continue;placed.push([x,z]);const ry=R(0,6.3),c=Math.cos(ry),sn=Math.sin(ry);
   if(k<.15){const cc=CANDY[n%6];pd.box(3,2.2,2.2,backM[n%5],[x,1.1,z],[0,ry,0]);pd.box(3.2,.12,1,wht,[x+sn*1.3,1,z+c*1.3],[0,ry,0]);pd.a(new THREE.ConeGeometry(2.3,1.3,4),cc,[x,2.85,z],[0,ry+PI/4,0]);pd.sph(.2,gold,[x,3.55,z]);
    for(let q=0;q<5;q++)pd.cyl(.05,.05,.4,[pink,mint,gold,blu,pur][q],[x+sn*1.45+c*(-1.2+q*.6),1.25,z+c*1.45-sn*(-1.2+q*.6)]);for(let q=0;q<4;q++)pd.tor(.14,.03,gold,[x+sn*.5+c*(-.9+q*.6),1.6,z+c*.5-sn*(-.9+q*.6)],[PI/2,0,0]);PS.push([x+sn*1.5,2.25,z+c*1.5,0xffe9a0,.35,n*.1]);pool(x+sn*1.8,z+c*1.8,3.5,0xffd8a0,.3);}
   else if(k<.55){pd.cyl(.5,.5,.06,wht,[x,.75,z],null,16);pd.cyl(.05,.05,.75,dk,[x,.38,z],null,8);pd.cyl(.03,.03,2.4,wht,[x,1.2,z],null,8);pd.a(new THREE.ConeGeometry(1.4,.5,10,1,true),parT[n%5],[x,2.35,z]);
    for(let q=0;q<3;q++){const a=ry+q*2.1;pd.cyl(.2,.2,.05,[pink,mint,gold][q],[x+Math.cos(a)*.9,.45,z+Math.sin(a)*.9],null,12);pd.cyl(.03,.03,.45,dk,[x+Math.cos(a)*.9,.22,z+Math.sin(a)*.9],null,6);}}
   else if(k<.8){for(let q=0;q<4;q++)pd.box(1.8,.06,.12,wdM,[x-sn*(.2*q-.3),.45,z-c*(.2*q-.3)],[0,ry,0]);for(let q=0;q<2;q++)pd.box(1.8,.12,.06,wdM,[x+sn*.35,.65+q*.2,z+c*.35],[0,ry,0]);for(const sd of[-.8,.8])pd.box(.06,.45,.6,dk,[x+c*sd,.22,z-sn*sd],[0,ry,0]);}
   else{pd.cyl(.9,.75,.7,LM(0xd8d0e4,{map:TX.stone}),[x,.35,z],null,16);for(let q=0;q<10;q++){const a=q*.63,r=R(.1,.6);pd.sph(.18,[pink,gold,GL(0xffffff,.4),red][q%4],[x+Math.cos(a)*r,.82+R(0,.1),z+Math.sin(a)*r]);}pd.sph(.55,GL(0x3a7a4a,.6),[x,.8,z],[1.2,.45,1.2]);}}
  // carousel plaza: a low railing ring with gates, flower beds and benches facing the ride
  for(let q=0;q<36;q++){const a=q/36*2*PI,a2=(q+1)/36*2*PI,r=10.6;if(q%9===0)continue;const x=CX+Math.cos(a)*r,z=CZ+Math.sin(a)*r,x2=CX+Math.cos(a2)*r,z2=CZ+Math.sin(a2)*r;pd.cyl(.07,.08,1.1,gold,[x,.55,z],null,8);pd.sph(.11,gold,[x,1.15,z]);
   const mx=(x+x2)/2,mz=(z+z2)/2,ang=Math.atan2(x2-x,z2-z);pd.box(.05,.08,Math.hypot(x2-x,z2-z),gold,[mx,1.0,mz],[0,ang,0]);pd.box(.04,.5,Math.hypot(x2-x,z2-z)*.9,[pink,mint,gold,blu][q%4],[mx,.55,mz],[0,ang,0]);}
  for(let q=0;q<8;q++){const a=q/8*2*PI+.2,r=13,x=CX+Math.cos(a)*r,z=CZ+Math.sin(a)*r;if(Math.hypot(x+44,z+10)<5||Math.hypot(x+46,z-4)<5)continue;if(q%2){pd.cyl(1.1,.95,.6,LM(0xd8d0e4,{map:TX.stone}),[x,.3,z],null,16);for(let k=0;k<12;k++){const b=k*.55,rr=R(.15,.9);pd.sph(.17,[pink,gold,GL(0xffffff,.4),red][k%4],[x+Math.cos(b)*rr,.7,z+Math.sin(b)*rr]);}pd.sph(.6,GL(0x3a7a4a,.6),[x,.7,z],[1.3,.5,1.3]);PS.push([x,1.2,z,0xffe9a0,.3,q*.2]);}
   else{const ry=-a+PI/2,c=Math.cos(ry),sn=Math.sin(ry);for(let k=0;k<4;k++)pd.box(1.8,.06,.12,wdM,[x+Math.cos(a)*(k*.15),.45,z+Math.sin(a)*(k*.15)],[0,ry,0]);pd.box(1.8,.3,.06,wdM,[x+Math.cos(a)*.6,.75,z+Math.sin(a)*.6],[0,ry,0]);for(const sd of[-.8,.8])pd.box(.06,.45,.5,dk,[x+c*sd,.22,z-sn*sd],[0,ry,0]);}}
  pd.done(P,INK1);mkPts(P,PS,{tw:.2});}
 // ---- lamp posts + string lights between them, balloons drifting up
 const lp=new Bld(),poles=[];for(let i=0;i<14;i++){const a=i/14*2*PI+.1,r=22;const x=Math.cos(a)*r,z=Math.sin(a)*r*.9+4;if(Math.hypot(x-CX,z-CZ)<10||Math.hypot(x,z-FZ)<12||Math.abs(x)<14&&z>8)continue;poles.push([x,z]);lp.cyl(.1,.14,5.4,dk,[x,2.7,z],null,10);lp.sph(.35,new THREE.MeshBasicMaterial({color:0xfff0c8}),[x,5.6,z]);lp.cyl(.4,.3,.15,dk,[x,5.95,z],null,10);pool(x,z,5,0xffe0a0,.3);}
 for(let i=0;i<8;i++){const x=R(-30,30),z=R(-8,30);if(Math.hypot(x-CX,z-CZ)<10||Math.abs(x)<14&&z>6)continue;lp.box(1.6,.12,.5,LM(0xc8a070,{map:TX.wood}),[x,.5,z],[0,R(0,3),0]);}
 lp.done(P,INK1);const PL=[];poles.forEach((p,i)=>{const q=poles[(i+1)%poles.length];if(Math.hypot(q[0]-p[0],q[1]-p[1])>26)return;for(let k=1;k<18;k++){const u=k/18;PL.push([lerp(p[0],q[0],u),5.4-Math.sin(u*PI)*1.4,lerp(p[1],q[1],u),BC[k%5],.36,u]);}});
 mkPts(P,PL,{tw:.25});
 // avenue: zig-zag string lights across from stall roof to stall roof
 {const L=[];for(let i=0;i<9;i++){const z0=32-i*2.8,z1=32-(i+1)*2.8,x0=i%2?7:-7,x1=-x0;for(let k=1;k<22;k++){const u=k/22;L.push([lerp(x0,x1,u),6.4-Math.sin(u*PI)*1.6,lerp(z0,z1,u),BC[(k+i)%5],.36,u]);}}
  const pb=new Bld();for(let i=0;i<=9;i++){const x=i%2?7:-7,z=32-i*2.8;pb.cyl(.07,.09,6.6,dk,[x*1.1,3.3,z],null,8);}pb.done(P,INK1);mkPts(P,L,{tw:.25});}
 // trees in planters wrapped in fairy lights
 {const tb=new Bld(),TLs=[],TP=[[-16,12],[16,12],[-16,30],[16,30],[-30,22],[30,-2],[-10,-16],[12,-16],[-34,-22],[40,14],[-2,-56],[24,30]];TP.forEach(([x,z],i)=>{tb.cyl(1.3,1.1,.8,LM(0xd8d0e4,{map:TX.stone}),[x,.4,z],null,16);tb.cyl(1.2,1.2,.1,LM(0x4a3a2a),[x,.82,z],null,16);
  for(let k=0;k<70;k++){const h=R(1.5,4.6),a=k*.7,r=(4.8-h)*.42+.2;TLs.push([x+Math.cos(a)*r,h+.6,z+Math.sin(a)*r,[0xffe9a0,0xffc85a,0xff9ad8][k%3],.3,rnd()]);}});tb.done(P,INK1);
  trees(P,TP.map(([x,z])=>[x,.8,z,1.15,R(0,6),0x62aa66]));mkPts(P,TLs,{tw:.5});TP.forEach(([x,z])=>pool(x,z,4,0xffd890,.3));}
 // teacup ride
 const TC0=[28,24],teac=G(P,[TC0[0],0,TC0[1]]),cups=[];{const tb=new Bld();tb.cyl(7,7.3,.5,pur,[0,.25,0],null,40);tb.cyl(6.8,6.8,.06,LM(0xffffff,{map:stripeT('#ff9ad8','#fff4f8',24)}),[0,.53,0],null,40);tb.cyl(.8,1,3,gold,[0,1.5,0],null,16);tb.a(new THREE.ConeGeometry(1.6,1.4,16),pink,[0,3.6,0]);tb.done(teac,INK1);
  for(let i=0;i<6;i++){const c=new Bld(),cc=CANDY[i%6];c.lat([[0,0],[.9,.05],[1.25,.4],[1.35,1.1],[1.28,1.15],[1.15,.5],[.0,.45]],cc,[0,.55,0],null,24);c.tor(.35,.08,wht,[1.45,1.2,0],[0,0,0]);c.cyl(1.36,1.36,.12,wht,[0,1.6,0],null,24,true);c.cyl(.6,.6,.5,dk,[0,.7,0],null,12);const g=c.done(teac,INK1);g.u=i/6*2*PI;cups.push(g);}
  const L=[];for(let i=0;i<48;i++){const a=i/48*2*PI;L.push([Math.cos(a)*7.2,.55,Math.sin(a)*7.2,BC[i%5],.4,i/12]);}mkPts(teac,L,{chase:.6});pool(TC0[0],TC0[1],10,0xff9ad8,.35);}
 // centre fountain with lit water
 {const f=new Bld();f.cyl(4,4.3,.6,LM(0xd8d0e4,{map:TX.stone}),[0,.3,8],null,32);f.cyl(3.6,3.6,.1,GL(0x3a8ae0,.05,.2,{emissive:0x2a6ad0,emissiveIntensity:.6}),[0,.55,8],null,32);f.cyl(.4,.6,2.2,wht,[0,1.4,8],null,16);f.cyl(1.4,1,.3,wht,[0,2.4,8],null,24);f.sph(.4,gold,[0,2.9,8]);f.done(P,INK1);pool(0,8,7,0x6ab0ff,.35);}
 const fountain=smoke(P,[0,2.9,8],{n:18,c:0xa8d8ff,rise:.5,spread:1.2,size:.7,drift:[0,0],op:.5,speed:3});
 const balls=[];for(let i=0;i<18;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.4,14,10).scale(1,1.2,1),GL([0xff3a5a,0x4ab0ff,0xffd84a,0xff6ab4,0x6af0c8,0xb070ff][i%6],.15));m.u=[R(-40,40),R(-30,40),R(0,1),R(.5,1)];m.castShadow=false;P.add(m);balls.push(m);}
 // ---- FIREWORKS: bursts in the sky, each repeating with new spots
 const FB=20,FN=200,fpos=new Float32Array(FB*FN*3),fa=new Float32Array(FB*FN*4),fc=new Float32Array(FB*FN*3),fd=new Float32Array(FB*FN*3);const FCOL=[0xff4a8a,0xffd85a,0x6af0c8,0x8ac8ff,0xff8a3a,0xc07aff,0xffffff,0x6aff8a];
 for(let b2=0;b2<FB;b2++){const a=b2<12?-PI/2+R(-1,1):b2/FB*2*PI,r=R(80,150),cx=Math.cos(a)*r,cz=Math.sin(a)*r,cy=R(50,80),off=R(0,6),c1=new THREE.Color(FCOL[b2%8]),c2=new THREE.Color(FCOL[(b2+3)%8]);
  for(let i=0;i<FN;i++){const k=b2*FN+i;const u=R(-1,1),th=R(0,6.3),s=Math.sqrt(1-u*u),sp2=i%3?R(.9,1):R(.45,.6);fd.set([Math.cos(th)*s*sp2,u*sp2,Math.sin(th)*s*sp2],k*3);fa.set([cx,cy,cz,off],k*4);const c=i%3?c1:c2;fc.set([c.r,c.g,c.b],k*3);}}
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(fpos,3));fg.setAttribute('d',new THREE.BufferAttribute(fd,3));fg.setAttribute('b',new THREE.BufferAttribute(fa,4));fg.setAttribute('col',new THREE.BufferAttribute(fc,3));
 const fwU={t:{value:0},map:{value:bulbT}};const fwM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:fwU,
  vertexShader:`attribute vec3 d,col;attribute vec4 b;uniform float t;varying vec3 vc;varying float va;
  void main(){float PER=4.2;float tt=t+b.w;float cy=floor(tt/PER);float age=mod(tt,PER)-.7;vec3 c=b.xyz+vec3(fract(sin(cy*12.9+b.w*7.)*437.)-.5,fract(sin(cy*7.3+b.w*3.)*251.)-.5,fract(sin(cy*3.1+b.w)*919.)-.5)*vec3(50.,20.,40.);
   vec3 p;float s;if(age<0.){float k=age/.7+1.;p=c*vec3(1.,0.,1.)+vec3(0.,c.y*k,0.)+d*.3;s=.5;va=step(.97,fract(d.x*31.))*k;vc=vec3(1.,.85,.6);}
   else{float r=26.*(1.-exp(-age*2.4));p=c+d*r-vec3(0.,1.6*age*age,0.);s=1.1*(1.-age/3.5);va=pow(max(0.,1.-age/3.3),1.6)*(.65+.35*sin(t*25.+d.y*60.));vc=mix(vec3(1.,.95,.85),col,smoothstep(0.,.35,age));}
   vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=s*2000./max(-mv.z,1.);}`,
  fragmentShader:'uniform sampler2D map;varying vec3 vc;varying float va;void main(){float a=texture2D(map,gl_PointCoord).a;gl_FragColor=vec4(vc*a*va*1.6,1.);}'});
 const fwP=new THREE.Points(fg,fwM);fwP.frustumCulled=false;fwP.renderOrder=-5;P.add(fwP);
 S.cams={
  gateWalk:[[-1.5,1.6,61],[0,1.8,50],[0,6,-30],[0,8,-34],44,12],
  carouselLow:[[CX+16,1.5,CZ+10],[CX+13,1.8,CZ+5],[CX,3.6,CZ],[CX,3.8,CZ],44,14],
  wheelUp:[[7,1.5,FZ+16],[4,2,FZ+12],[0,12,FZ],[0,19,FZ],52,10],
  loopSide:[[LX-10,2,LZ+18],[LX+4,3,LZ+16],[LX,8,LZ],[LX+3,9,LZ],44,12],
  stallsGlide:[[-2.5,1.8,40],[2.5,1.9,20],[7,3.4,30],[7,3.4,10],44,14],
  towerRise:[[DX+20,1.6,DZ+24],[DX+17,5,DZ+21],[DX,9,DZ],[DX,30,DZ],46,10],
  fireworksWide:[[40,28,80],[16,34,88],[0,22,-40],[-4,26,-50],46,8]};
 const lan=[];for(let i=0;i<46;i++){const a=R(-PI*.95,-.05),r=R(50,140),m=glow(P,[Math.cos(a)*r,R(15,70),Math.sin(a)*r],[0xffb060,0xffd080,0xff9a6a][i%3],R(1.6,2.6),.85);m.u=[m.position.y,R(.4,1),R(0,6)];lan.push(m);}
 {const CF=[],PT=[],FL=[],FG=[];const cams=S.cams;for(const[k,c]of Object.entries(cams)){if(k==='fireworksWide')continue;for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L,h=Math.max(.8,p[1]-hT(p[0],p[2]));if(h>6)continue;
  for(const m of[1.05,1.35,1.8,2.4])for(const sd of[-1,1]){const d=h/.42*m,lat=sd*d*R(.13,.27),x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat,y=hT(x,z),sc=d*.06;
   for(let q=0;q<22;q++)CF.push([x+R(-1,1)*sc*9-sd*R(0,1)*d*.12,y+.012,z+R(-1,1)*sc*9,sc*R(.8,1.6),R(0,6),BC[q%5]]);
   if(m>1.3&&rnd()<.55){const ps=R(1.3,1.8);PT.push([x,y,z,ps,R(0,6),[0xff6ab4,0x6af0c8,0xffc85a,0x8a4ae0][Math.floor(R(0,4))]]);for(let q=0;q<9;q++)FL.push([x+R(-.2,.2)*ps,y+.17*ps,z+R(-.2,.2)*ps,R(.9,1.3),0,[0xff6ab4,0xffc85a,0xffffff,0xe8343a,0x8a4ae0][q%5]]);}}}}
  scat(P,new THREE.BoxGeometry(.05,.004,.03),LM(0xffffff),CF.length,i=>CF[i],0);scatInk(P,new THREE.CylinderGeometry(.18,.15,.16,14).translate(0,.08,0),GL(0xffffff,.3),PT.length,i=>PT[i]);
  scat(P,new THREE.SphereGeometry(.045,8,6),GL(0xffffff,.4),FL.length,i=>FL[i],0);if(FG.length)mkPts(P,FG,{tw:.3});}
 S.tick=t=>{ptsU.t.value=t;lan.forEach(m=>{m.position.y=m.u[0]+fr(t*.01*m.u[1]+m.u[2])*25;m.material.opacity=.7+.2*Math.sin(t*3+m.u[2]);});fwU.t.value=t;fountain(t);const wa=t*.12;wheel.rotation.z=wa;gond.forEach(g=>{const a=g.u+wa;g.position.set(Math.cos(a)*FR,FH+Math.sin(a)*FR,FZ);g.rotation.z=Math.sin(t*1.3+g.u)*.04;});
  car.rotation.y=-t*.35;horses.forEach(h=>{h.position.y=2+.42*Math.sin(t*2.2+h.u[0]*1.7);h.rotation.z=.07*Math.cos(t*2.2+h.u[0]*1.7);});
  const u0=fr(t*.045);train.forEach((g,k)=>{const u=fr(u0-k*.0045),i=Math.floor(u*NS)%NS;const M=new THREE.Matrix4().makeBasis(TS[i],TN[i],TT[i]);g.position.copy(curve.getPointAt(u)).addScaledVector(TN[i],.1);g.quaternion.setFromRotationMatrix(M);});
  teac.rotation.y=t*.3;cups.forEach(g=>{const a=g.u+t*.25;g.position.set(Math.cos(a)*4.3,0,Math.sin(a)*4.3);g.rotation.y=t*1.6+g.u;});ringG.position.y=4+34*(.5+.5*Math.sin(t*.5))**3;balls.forEach(m=>{const a=fr(t*.03*m.u[3]+m.u[2]);m.position.set(m.u[0]+Math.sin(t*.4+m.u[2]*9)*2,2+a*60,m.u[1]);m.visible=a<.95;});};
 S.spots={gate:[0,0,GZ-4],fountain:[0,0,12.5],carousel:[CX+9,0,CZ+2],wheelBase:[0,0,FZ+9],coasterStation:[22,2.8,-10],stalls:[stalls[4][0]*.85,0,stalls[4][1]*.85],dropTower:[DX+6,0,DZ+4]};

 S.orbit={c:[20,4,0],r:48,h:25};
});
