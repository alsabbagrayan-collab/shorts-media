// ===== SUPERMARKET: bright sunny midday store. Aisles of real-looking packaged goods (cereal, cans, bottles, jars, snack bags), glass-door fridges, fruit and veg, checkouts, trolleys, satin tiled floor, sunny car park through the glass front.
defSet('supermarket',{title:'Supermarket',desc:'Bright midday supermarket: long aisles packed with colourful boxes, cans, bottles and snack bags, glass-door fridges, fruit and veg market, bakery, checkout lanes, trolleys, satin tiled floor, sunny car park through the glass front.',
 pal:['#f6f1e6 warm white','#3aa84a produce green','#e0262e cart red','#2a7ad8 fridge blue','#ffd23a sunny yellow'],
 mood:{sun:0xfff0d4,si:2.1,sd:[.35,.62,.7],h:1.55,hc:0xf2f6ff,hg:0xd8ccb8,fog:0xe8f0f6,fn:70,ff:420,tint:[1.0,1,1.01],css:'saturate(1.22) contrast(1.07) brightness(1.02)',warm:'rgba(255,200,140,.05)',leak:.3,rays:0,ink:.9},
 sky:{top:0x2a84e8,mid:0x90ccf5,hor:0xf4f0e2,sun:[.35,.62,.7],sunC:0xfff4d8,glow:.7,cl:{cover:.4,cover2:.3,speed:1.2,scale:1.1,shade:0xb8c8dc},
  ranges:[{c:0x9ab4c8,h:45,r:640,rough:.8},{c:0x86a07a,h:28,r:560,rough:1.1}]},
 weather:null},(S,P)=>{
 const B=new Bld(),GB=new Bld(),H=7,X0=-30,X1=30,Z0=-40,Z1=10;
 const white=LM(0xf6f4ee),steel=GL(0xc8ccd4,.3,.8),dark=LM(0x30333a),red=GL(0xe0262e,.3,.1),grn=GL(0x3aa84a,.35),yel=GL(0xffd23a,.35),blu=GL(0x2a7ad8,.35);
 const pineT=ctex(256,256,(x,w,h)=>{for(let j=0;j<8;j++){const v=R(.9,1.06);x.fillStyle=`rgb(${226*v|0},${178*v|0},${120*v|0})`;x.fillRect(0,j*32,w,29);x.strokeStyle='rgba(140,90,40,.3)';for(let k=0;k<4;k++){x.beginPath();x.moveTo(0,j*32+R(3,26));x.bezierCurveTo(90,j*32+R(3,26),170,j*32+R(3,26),256,j*32+R(3,26));x.stroke();}x.fillStyle='#7a4a28';x.fillRect(0,j*32+29,w,3);}},[1,1]);
 const wood=LM(0xffffff,{map:pineT});
 // ---------- satin tiled floor (no glare): checker + speck, receives shadows ----------
 const tileT=ctex(512,512,(x,w,h)=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=(i+j)%2?R(196,204):R(212,220);x.fillStyle=`rgb(${v|0},${v-6|0},${v-16|0})`;x.fillRect(i*128,j*128,128,128);}speck(x,w,h,2200,['#c8c0b0','#fffaf0','#d8d0c0'],1,2.5,.3,.7);x.strokeStyle='rgba(120,110,95,.5)';x.lineWidth=3;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,h);x.stroke();x.beginPath();x.moveTo(0,i*128);x.lineTo(w,i*128);x.stroke();}},[1,1]);
 {const m=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0,Z1-Z0).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:rep(tileT,25,21),roughness:.5,metalness:0,envMap:ENV,envMapIntensity:.22}));m.position.set(0,.006,(Z0+Z1)/2);m.receiveShadow=true;P.add(m);}
 B.box(54,.01,.5,LM(0x3aa84a),[0,.012,-9]);B.box(.5,.01,18,LM(0x3aa84a),[6.5,.012,0]);B.box(.5,.01,6,LM(0xffd23a),[-4.5,.012,7]);
 // ---------- the store shell (glass front); ceiling is one-sided so high/top views look in like a dollhouse ----------
 const ceilT=ctex(256,256,(x,w,h)=>{x.fillStyle='#f2f0ec';x.fillRect(0,0,w,h);x.strokeStyle='#cdc8c0';x.lineWidth=4;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,h);x.stroke();x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke();}speck(x,w,h,300,['#d8d4ce'],1,2,.3,.6);},[1,1]);
 const ceilM=LM(0xffffff,{map:rep(ceilT,30,25)}),wallT=ctex(256,256,(x,w,h)=>{x.fillStyle='#f4efe4';x.fillRect(0,0,w,h);speck(x,w,h,700,['#ebe4d6','#fbf8f0'],2,8,.25,.5);},[1,1]);
 const shell=room(P,{w:60,d:50,h:H,x:0,z:-15,t:.4,floor:LM(0xe8eaec),wall:LM(0xffffff,{map:wallT}),ceil:ceilM,frame:LM(0x3a3e46),
  win:[['s',-17,3,22,4.8],['s',17,3,22,4.8],['e',-4,4.4,18,2.4]],door:['s',0,6,3.2]});shell.m.delete(ceilM);shell.done(P,INK1,[]);
 {const m=new THREE.Mesh(new THREE.PlaneGeometry(60.8,50.8).rotateX(PI/2),ceilM);m.position.set(0,H-.01,-15);P.add(m);}
 const glass=new THREE.MeshStandardMaterial({color:0xcfe8ff,roughness:.04,metalness:.1,transparent:true,opacity:.16,envMap:ENV,envMapIntensity:1,depthWrite:false});
 for(const x of[-17,17]){GB.box(22,4.8,.04,glass,[x,3,Z1+.2]);for(let i=0;i<=8;i++)B.box(.08,4.8,.12,LM(0x3a3e46),[x-11+i*2.75,3,Z1+.2]);}
 for(const a of[-1,1])GB.box(2.9,3.1,.05,glass,[a*1.6,1.55,Z1+.05]);B.box(6.2,.4,.6,LM(0x3a3e46),[0,3.35,Z1+.2]);GB.box(18,2.4,.04,glass,[X1+.2,4.4,-19]);
 // exterior: fascia band, canopy with soffit lights, parapet
 B.box(61,1.3,.3,red,[0,6.4,Z1+.55]);B.box(61,.25,.32,grn,[0,5.65,Z1+.56]);B.box(10,.3,3,white,[0,3.55,Z1+1.8]);B.box(10.1,.4,.1,red,[0,3.55,Z1+3.3]);for(const a of[-4.8,4.8])B.cyl(.1,.1,3.5,steel,[a,1.75,Z1+3.1]);
 const lightT=ctex(64,32,(x,w,h)=>{const g=x.createRadialGradient(32,16,2,32,16,40);g.addColorStop(0,'#fbfcfd');g.addColorStop(.7,'#e2e8ec');g.addColorStop(1,'#b8c4cc');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='rgba(110,125,135,.5)';x.lineWidth=2;x.strokeRect(1,1,w-2,h-2);x.beginPath();x.moveTo(32,0);x.lineTo(32,h);x.stroke();});const lightM=new THREE.MeshBasicMaterial({map:lightT,color:new THREE.Color(.9,.92,.94)});for(let i=0;i<4;i++)B.cyl(.18,.18,.03,lightM,[-3+i*2,3.39,Z1+1.8],null,12);
 for(let i=0;i<6;i++)B.sph(.55,[red,yel,grn][i%3],[-22+i*9,6.4,Z1+.75],[1,1,.25]);
 for(const s of[-1,1]){B.box(61,.8,.3,white,[0,H+.4,s>0?Z1+.3:Z0-.3]);B.box(.3,.8,51,white,[s*30.3,H+.4,-15]);}
 // ceiling light panels (face down only)
 {const gs=[];for(let x=-28;x<=28;x+=4)for(let z=-38.5;z<=8.5;z+=3)gs.push(new THREE.PlaneGeometry(1.2,.56).rotateX(PI/2).translate(x,H-.04,z));const m=new THREE.Mesh(mergeGeometries(gs),lightM);P.add(m);}
 // wall bands + section boards (no words)
 B.box(59.6,.6,.05,grn,[0,4.4,Z0+.03]);B.box(.05,.6,49.6,red,[X0+.03,4.4,-15]);B.box(.05,.6,49.6,yel,[X1-.03,4.4,-15]);
 const icon=(bg,fg,k)=>ctex(128,128,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.strokeStyle=fg;x.lineWidth=10;
  if(k===0){x.beginPath();x.arc(64,70,34,0,7);x.fill();x.fillRect(60,20,8,22);x.beginPath();x.ellipse(82,28,16,8,-.5,0,7);x.fill();}
  if(k===1){x.beginPath();x.ellipse(58,64,40,22,0,0,7);x.fill();x.beginPath();x.moveTo(92,64);x.lineTo(118,40);x.lineTo(118,88);x.fill();}
  if(k===2){x.fillRect(50,40,28,72);x.fillRect(56,16,16,26);}
  if(k===3){x.beginPath();x.moveTo(20,100);x.lineTo(64,20);x.lineTo(108,100);x.closePath();x.fill();}
  if(k===4){x.beginPath();x.arc(64,64,40,0,7);x.stroke();x.beginPath();x.arc(64,64,16,0,7);x.fill();}
  if(k===5){for(let i=0;i<3;i++){x.beginPath();x.arc(36+i*28,64+(i%2)*14,18,0,7);x.fill();}}});
 const ICN=[['#3aa84a','#ffffff'],['#2a7ad8','#ffffff'],['#e0262e','#ffffff'],['#ffd23a','#e0262e'],['#8a3ad8','#ffffff'],['#f08a2a','#ffffff'],['#1aa8b8','#ffffff'],['#e04a9a','#ffffff'],['#3aa84a','#ffd23a']].map((c,i)=>LM(0xffffff,{map:icon(c[0],c[1],i%6)}));
 for(let i=0;i<9;i++){const x=-24+i*6;for(const s of[-1,1])B.cyl(.012,.012,1.3,steel,[x+s*.9,H-.65,-11]);B.box(2.2,.9,.08,ICN[i],[x,5.25,-11]);}
 for(let i=0;i<6;i++)B.box(5,1.8,.06,ICN[(i+3)%9],[-25+i*10,5.4,Z0+.06]);
 // ---------- product packaging atlas: 64 designs (colour blocks, picture, logo blob, fake label bars; no words) ----------
 const PC=['#e0262e','#ffd23a','#2a7ad8','#3aa84a','#f08a2a','#8a3ad8','#1aa8b8','#e04a9a','#f4f0e6','#2a2a3a','#7a3a1a','#ff7ab8'];
 const atlas=ctex(1024,1024,(x,w,h)=>{for(let j=0;j<64;j++){const ox=(j%8)*128,oy=Math.floor(j/8)*128,A=PC[j%12],Bc=PC[(j*5+3)%12],C=PC[(j*7+1)%12],k=j%6;x.save();x.beginPath();x.rect(ox,oy,128,128);x.clip();
  x.fillStyle=A;x.fillRect(ox,oy,128,128);const g=x.createLinearGradient(ox,0,ox+128,0);g.addColorStop(0,'rgba(0,0,0,.18)');g.addColorStop(.3,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(0,0,0,.2)');
  x.fillStyle=Bc;if(k===0)x.fillRect(ox,oy,128,34);if(k===1){x.beginPath();x.moveTo(ox,oy+90);x.bezierCurveTo(ox+40,oy+70,ox+80,oy+110,ox+128,oy+86);x.lineTo(ox+128,oy+128);x.lineTo(ox,oy+128);x.fill();}if(k===2)x.fillRect(ox+44,oy,40,128);if(k===3){x.fillRect(ox,oy+100,128,28);x.fillRect(ox,oy,128,14);}if(k===4){x.beginPath();x.arc(ox+64,oy+64,52,0,7);x.fill();}if(k===5){for(let i=0;i<5;i++)x.fillRect(ox+i*28,oy,12,128);}
  x.fillStyle=C;x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=4;const pk=(j*3)%5;x.beginPath();if(pk===0){x.arc(ox+64,oy+70,22,0,7);x.fill();x.fillStyle='#3a8a2a';x.beginPath();x.ellipse(ox+74,oy+46,10,5,-.6,0,7);x.fill();}
  else if(pk===1){for(let i=0;i<3;i++){x.beginPath();x.arc(ox+42+i*22,oy+72+(i%2)*8,13,0,7);x.fill();}}else if(pk===2){x.moveTo(ox+64,oy+42);for(let i=1;i<10;i++){const a=i/10*2*PI,r=i%2?12:28;x.lineTo(ox+64+Math.sin(a)*r,oy+70-Math.cos(a)*r);}x.fill();}
  else if(pk===3){x.roundRect(ox+30,oy+52,68,40,18);x.fill();x.stroke();}else{x.ellipse(ox+64,oy+72,34,20,0,0,7);x.fill();x.stroke();}
  x.fillStyle='#ffffff';x.beginPath();x.roundRect(ox+22,oy+16+(k===0?2:0),84,22,11);x.fill();x.fillStyle=A===PC[8]?'#e0262e':A;x.beginPath();x.ellipse(ox+64,oy+27+(k===0?2:0),26,6,0,0,7);x.fill();
  x.fillStyle=k%2?'rgba(255,255,255,.85)':'rgba(30,30,40,.6)';for(let i=0;i<3;i++)x.fillRect(ox+20+i*8,oy+104+(i%2)*6,i===1?52:30,4);x.fillStyle=Bc;x.beginPath();x.arc(ox+108,oy+108,10,0,7);x.fill();
  x.fillStyle=g;x.fillRect(ox,oy,128,128);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;x.strokeRect(ox+1,oy+1,126,126);x.restore();}});
 const prodMat=(r,m)=>{const mt=new THREE.MeshStandardMaterial({map:atlas,roughness:r,metalness:m,envMap:ENV,envMapIntensity:.55});mt.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aOff;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vMapUv*.125+aOff;');};mt.customProgramCacheKey=()=>'prodAtlas';return mt;};
 const PM=[prodMat(.55,0),prodMat(.55,0),prodMat(.3,.55),prodMat(.18,.05),prodMat(.25,.05),prodMat(.4,.05)];
 const bot=new THREE.LatheGeometry([[0,0],[.045,0],[.05,.02],[.05,.17],[.032,.215],[.018,.245],[.019,.285],[0,.285]].map(p=>new THREE.Vector2(...p)),14);
 const PG=[new THREE.BoxGeometry(.07,.3,.2).translate(0,.15,0),new THREE.BoxGeometry(.06,.18,.14).translate(0,.09,0),new THREE.CylinderGeometry(.045,.045,.13,16).translate(0,.065,0),bot,new THREE.CylinderGeometry(.055,.055,.12,16).translate(0,.06,0),new THREE.SphereGeometry(.14,14,8).scale(.45,1.1,1).translate(0,.15,0)];
 const PW=[.2,.14,.092,.102,.112,.22],PL=[[],[],[],[],[],[]];
 const inst=(geo,mat,L)=>{if(!L.length)return;const g=geo.clone(),m=new THREE.InstancedMesh(g,mat,L.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),off=new Float32Array(L.length*2);
  L.forEach((r,i)=>{e.set(0,r[4]||0,0);q.setFromEuler(e);M.compose(new THREE.Vector3(r[0],r[1],r[2]),q,new THREE.Vector3(r[3],r[3]*(r[6]||1),r[3]));m.setMatrixAt(i,M);off[i*2]=(r[5]%8)/8;off[i*2+1]=1-(Math.floor(r[5]/8)+1)/8;});
  g.setAttribute('aOff',new THREE.InstancedBufferAttribute(off,2));m.castShadow=true;m.receiveShadow=true;P.add(m);return m;};
 // shelf run: products facing +x (s=1) or -x, from z0 to z1 at height y; blocks of one product/design like real facings
 const run=(x,s,z0,z1,y,types,rows=2,sc=1)=>{for(let z=z0;z<z1-.15;){const t=types[Math.floor(R(0,types.length))],d=Math.floor(R(0,64)),w=PW[t]*sc+.012,n=Math.max(2,Math.floor(R(.5,1.5)/w)),gap=rnd()<.06;
   for(let i=0;i<n&&z+w<=z1;i++,z+=w){if(gap&&i>n-3)continue;for(let r=0;r<rows;r++)PL[t].push([x+s*(.46-r*.15),y,z+w/2,sc,(s>0?0:PI)+R(-.06,.06)+(t===2||t===3||t===4?R(0,6.3):0),d]);}z+=.04;}};
 // ---------- aisles: gondolas full of products ----------
 const gonM=LM(0xe8e6e2),kick=[grn,red,blu,yel];const ZA=-34,ZB=-12,LA=ZB-ZA;
 const tagM=LM(0xffffff),tags=[];
 for(let i=0;i<9;i++){const x=-24+i*6;B.box(.08,2.2,LA,gonM,[x,1.1,ZA+LA/2]);B.box(1.2,.16,LA,kick[i%4],[x,.08,ZA+LA/2]);B.box(1.25,.3,LA+.1,ICN[i],[x,2.35,ZA+LA/2]);
  for(const s of[-1,1]){for(let l=0;l<5;l++){B.box(.5,.035,LA,gonM,[x+s*.3,.2+l*.4,ZA+LA/2]);B.box(.02,.06,LA,l%2?yel:white,[x+s*.56,.2+l*.4,ZA+LA/2]);for(let z=ZA+.4;z<ZB;z+=.7)tags.push([x+s*.575,.2+l*.4,z,1,0,0xffffff]);
    const ty=l===0?[0,5]:l===4?[1,5,0]:[[0,1],[2,4],[3,2],[0,5,1]][(i+l+(s>0?1:0))%4];run(x,s,ZA+.05,ZB-.05,.22+l*.4,ty,2,l===0?1.15:1);}}
  for(const z of[ZA-.6,ZB+.6]){B.box(1.2,1.5,1,gonM,[x,.75,z]);B.box(1.22,.3,1.02,kick[(i+1)%4],[x,1.4,z]);}}
 scat(P,new THREE.BoxGeometry(.012,.035,.07),tagM,tags.length,i=>tags[i],0);
 // end caps stacked high with promo boxes
 for(let i=0;i<9;i++)for(const z of[ZB+.6,ZA-.6]){const d=Math.floor(R(0,64));for(let a=0;a<3;a++)for(let b=0;b<3;b++)PL[0].push([-24+i*6+(a-1)*.32,1.56+b*.44,z+(z>-20?.2:-.2),1.45,(z>-20?-PI/2:PI/2),d]);}
 // fridges along the back wall (glass doors, lit inside) full of bottles
 const shelfM=LM(0xdde4ea),fIn=new THREE.MeshBasicMaterial({color:new THREE.Color(.95,1,1.06)}),fFrame=LM(0x4a4e58);
 for(let i=0;i<46;i++){const x=-27.5+i*1.2;B.box(1.2,2.4,.05,fIn,[x,1.35,Z0+.25]);B.box(.06,2.45,.45,fFrame,[x-.6,1.3,Z0+.8]);GB.box(1.16,2.36,.03,glass,[x,1.32,Z0+1]);B.box(.04,.6,.04,steel,[x+.48,1.4,Z0+1.05]);for(let l=0;l<4;l++){B.box(1.1,.03,.7,shelfM,[x,.4+l*.55,Z0+.6]);const d=Math.floor(R(0,64)),ty=l%2?3:4;for(let k=0;k<10;k++)for(let r=0;r<2;r++)PL[ty].push([x-.5+k*.11,.42+l*.55,Z0+.75-r*.16,1,R(0,6.3),d]);}}
 B.box(56,.18,.9,fFrame,[0,2.62,Z0+.6]);B.box(56,.4,.9,blu,[0,2.92,Z0+.6]);B.box(56,.12,.92,new THREE.MeshBasicMaterial({color:new THREE.Color(1.1,1.2,1.3)}),[0,2.66,Z0+.6]);B.box(56,.3,.95,fFrame,[0,.15,Z0+.6]);
 // open chillers along the left wall + bakery racks on the right
 B.box(1.4,1,32,LM(0xf4f4f6),[X0+1.1,.5,-21]);B.box(.2,2.4,32,blu,[X0+.5,1.6,-21]);B.box(1.1,.06,31.6,fIn,[X0+1.1,1.02,-21]);for(let l=0;l<2;l++)B.box(.7,.04,32,LM(0xdde4ea),[X0+.8,1.4+l*.45,-21]);
 run(X0+.5,1,-36.8,-5.2,1.05,[1,4],3,1);run(X0+.33,1,-36.8,-5.2,1.42,[4,2],2,1);run(X0+.33,1,-36.8,-5.2,1.87,[1,3],2,1);
 const breadT=ctex(128,64,(x,w,h)=>{x.fillStyle='#c8803a';x.fillRect(0,0,w,h);speck(x,w,h,200,['#e8a860','#a8602a','#f4d0a0'],1,4,.3,.7);for(let i=0;i<5;i++){x.strokeStyle='#f4d8a8';x.lineWidth=3;x.beginPath();x.moveTo(14+i*24,10);x.lineTo(24+i*24,54);x.stroke();}},[1,1]);
 const bread=LM(0xffffff,{map:breadT}),bread2=LM(0xe8c088,{map:breadT});for(let r=0;r<6;r++){const z=-34+r*4.2;B.box(1.2,2.1,3.6,wood,[X1-.9,1.05,z]);for(let l=0;l<4;l++){B.box(1.1,.04,3.4,LM(0xd8b080),[X1-1,.36+l*.48,z]);for(let k=0;k<9;k++)B.sph(.13,k%2?bread:bread2,[X1-1.05,.45+l*.48,z-1.5+k*.38],[1.5,.7,1]);}}
 // ---------- produce section ----------
 const fruit=[[],[],[],[]];const FR=[0xd8283a,0xf08a1a,0xffd23a,0x7ac83a,0x6a2a7a,0xe8401a,0x3a8a2a,0xc8a03a];
 const stand=(x,z,ry)=>{B.box(2.6,.8,1.6,wood,[x,.4,z],[0,ry,0]);for(let a=0;a<2;a++)for(let b=0;b<2;b++){const cx=x+(a-.5)*1.25,cz=z+(b-.5)*.78,ty=Math.floor(R(0,8)),c=FR[ty];B.box(1.2,.18,.74,wood,[cx,.88+b*.15,cz]);
   for(let i=0;i<8;i++)for(let j=0;j<5;j++)for(let k=0;k<2;k++){if(k&&(i%3===0))continue;fruit[ty===2?2:ty===3||ty===6?3:ty===7?1:0].push([cx-.5+i*.14+(k?.07:0),.96+b*.15+k*.08,cz-.28+j*.14+(k?.07:0),ty===2?1:R(.9,1.1),R(0,6),ty===2?0xffd23a:c,1,R(-.3,.3),R(-.3,.3)]);}}
  B.box(.04,.5,.04,dark,[x-1.25,1.25,z+.8]);B.box(.04,.5,.04,dark,[x+1.25,1.25,z+.8]);B.box(2.6,.25,.04,[grn,yel,red][Math.floor(R(0,3))],[x,1.5,z+.8]);};
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)stand(10+i*5,-5+j*4.5,0);
 for(const bx of[12.5,17.5,22.5])for(const bz of[-2.75,1.75]){B.box(1.3,.55,1.0,wood,[bx,.28,bz]);B.box(1.36,.08,1.06,[grn,red,yel][Math.floor(R(0,3))],[bx,.58,bz]);const fc=FR[Math.floor(R(0,8))];for(let k=0;k<12;k++)B.sph(.15,GL(fc,.45),[bx-.45+(k%4)*.3,.68,bz-.3+Math.floor(k/4)*.3]);}
 for(let i=0;i<5;i++){const x=10+i*4,z=7;B.box(1.8,.5,1.2,wood,[x,.25,z]);for(let k=0;k<6;k++)B.sph(.18,i%2?GL(0x2a7a2a,.4):GL(0xf08a1a,.5),[x-.55+(k%3)*.55,.62,z-.3+Math.floor(k/3)*.55],[1,i%2?.85:.9,1]);}
 B.box(.4,2.3,18,LM(0x2a6a3a),[X1-.4,1.6,-0]);for(let l=0;l<3;l++)B.box(.9,.05,18,LM(0xdde4ea),[X1-.9,.8+l*.6,0],[0,0,-.25]);for(let z=-8.8;z<9;z+=.25)for(let l=0;l<3;l++)fruit[3].push([X1-.95,.88+l*.6,z,R(1.1,1.4),R(0,6),[0x3a8a2a,0x7ac83a,0xd8283a,0xf08a1a][(l+Math.floor(z))&3],.7]);
 const mist=[];for(let z=-8;z<9;z+=3)mist.push(smoke(P,[X1-1.1,2.4,z],{n:6,c:0xffffff,rise:-.1,spread:.3,size:.8,drift:[-.12,0],op:.16,speed:.6}));
 // ---------- checkouts ----------
 const beltT=ctex(64,256,(x,w,h)=>{x.fillStyle='#3a3d44';x.fillRect(0,0,w,h);for(let i=0;i<32;i++){x.fillStyle='#55596260';x.fillRect(0,i*8,w,3);x.fillStyle='#22242a';x.fillRect(0,i*8+3,w,1);}x.fillStyle='rgba(255,255,255,.06)';x.fillRect(6,0,4,h);x.fillRect(w-10,0,4,h);},[1,1]);const beltM=LM(0xffffff,{map:beltT}),scr=new THREE.MeshBasicMaterial({color:0x5ab8ff});
 for(let i=0;i<4;i++){const x=-25+i*5.5;B.box(.9,.9,5.5,steel,[x,.45,3.5]);B.box(.92,.12,5.52,[red,grn,blu,yel][i],[x,.85,3.5]);B.a(new THREE.BoxGeometry(.6,.05,3.6),beltM,[x,.93,2.6]);B.box(.08,.12,3.6,steel,[x-.34,.98,2.6]);B.box(.08,.12,3.6,steel,[x+.34,.98,2.6]);
  B.box(.5,.35,.4,dark,[x+.1,1.1,5]);B.box(.35,.25,.04,scr,[x+.1,1.35,4.8],[-.4,0,0]);B.box(.6,.05,.7,steel,[x,.95,6.6]);B.box(.9,1.4,.6,LM(0x3a3e46),[x+1,.7,2.3]);
  B.cyl(.04,.04,2.3,steel,[x-.4,2.05,6.1]);const lc=[0x3aff7a,0xff4040,0x3aff7a,0x3aff7a][i];B.cyl(.22,.22,.12,new THREE.MeshBasicMaterial({color:lc}),[x-.4,3.3,6.1],[PI/2,0,0],18);glow(P,[x-.4,3.3,6.1],lc,1.0,.4);
  for(let l=0;l<4;l++)for(let k=0;k<5;k++)PL[1].push([x+1.15+k*0-.0,.3+l*.3,1.75+k*.13,1,PI/2,Math.floor(R(0,64))]);
  for(let k=0;k<3;k++)PL[[2,3,0][k]].push([x+R(-.15,.15),.955,1.6+k*.6,1,R(0,6),Math.floor(R(0,64))]);
  for(const z of[.8,4.4])B.cyl(.03,.03,.62,steel,[x,.93,z],[0,0,PI/2],12);for(let k=0;k<5;k++)B.cyl(.022,.022,.6,steel,[x,.935,4.5+k*.06],[0,0,PI/2],8);
  B.box(.58,.04,.03,LM(0xffd23a),[x,.98,2.0]);B.box(.58,.04,.03,LM(0x3aa84a),[x,.98,3.3],[0,0,0]);
  B.box(.62,.06,.42,LM(0x2a2c30),[x,.93,4.82]);B.box(.4,.01,.28,new THREE.MeshStandardMaterial({color:0x1a2a2a,roughness:.02,metalness:.4,envMap:ENV}),[x,.965,4.82]);B.box(.36,.006,.02,new THREE.MeshBasicMaterial({color:new THREE.Color(1.3,.15,.1)}),[x,.97,4.82]);
  B.box(.5,.32,.08,LM(0x2a2c30),[x,1.12,5.04]);B.box(.42,.16,.01,new THREE.MeshStandardMaterial({color:0x1a2a2a,roughness:.02,metalness:.4,envMap:ENV}),[x,1.12,4.995]);
  B.cyl(.025,.025,.5,steel,[x-.42,1.15,4.6]);B.box(.3,.22,.03,LM(0x2a2c30),[x-.42,1.45,4.6],[-.25,.5,0]);B.box(.26,.18,.01,new THREE.MeshBasicMaterial({map:ctex(64,48,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#3a9ae8');g.addColorStop(1,'#7ad8ff');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.fillRect(6,8,30,5);c.fillRect(6,18,40,4);c.fillRect(6,26,22,4);c.fillStyle='#3aa84a';c.fillRect(40,32,18,10);})}),[x-.415,1.45,4.616],[-.25,.5,0]);
  B.box(.12,.05,.2,LM(0x2a2c30),[x+.36,1.0,5.6],[-.3,0,0]);B.box(.08,.03,.05,new THREE.MeshBasicMaterial({color:0x6ad0ff}),[x+.36,1.03,5.55],[-.3,0,0]);
  B.cyl(.25,.25,.04,steel,[x,1.0,6.6],null,16);B.cyl(.02,.02,.5,steel,[x,1.25,6.6]);for(let k=0;k<3;k++){const a=k*2.1;B.a(new THREE.BoxGeometry(.3,.36,.2),new THREE.MeshLambertMaterial({color:[0xf4f0e6,0x3aa84a,0xf4f0e6][k],transparent:true,opacity:.92}),[x+Math.sin(a)*.18,1.2,6.6+Math.cos(a)*.18],[0,a,0]);}}
 // ---------- trolleys ----------
 const wire=new THREE.MeshStandardMaterial({color:0xd8dce4,metalness:.8,roughness:.3,envMap:ENV,wireframe:true}),blk=LM(0x1a1a1a);
 const trolley=(x,z,ry,full)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c],R0=[0,ry,0];B.a(new THREE.BoxGeometry(.55,.45,.85,4,4,7),wire,Q(0,.78,0),R0);
  for(const a of[-.27,.27]){B.box(.03,.03,.9,steel,Q(a,1.0,0),R0);B.box(.03,.03,.9,steel,Q(a,.56,0),R0);B.box(.03,.5,.03,steel,Q(a,.3,.42),R0);B.box(.03,.5,.03,steel,Q(a,.3,-.4),R0);B.box(.03,.03,.85,steel,Q(a*.8,.12,0),R0);}
  B.box(.6,.06,.06,red,Q(0,1.12,-.5),R0);B.box(.6,.3,.05,red,Q(0,.86,.44),R0);for(const a of[-.22,.22])for(const d of[-.38,.38])B.box(.04,.12,.12,blk,Q(a,.06,d),R0);
  if(full){for(let k=0;k<7;k++){const t=[0,2,3,5,1,4,0][k];const q=Q(R(-.15,.15),.6,R(-.3,.3));PL[t].push([q[0],q[1],q[2],1,R(0,6.3),Math.floor(R(0,64))]);}B.sph(.12,GL(0xf08a1a,.5),Q(.1,.75,.2));B.sph(.1,GL(0x7ac83a,.5),Q(-.12,.74,-.1));}};
 trolley(4,5,.4,1);trolley(-2.5,-6.5,1.4,1);trolley(-15,-20,0,1);trolley(12,-9,.9,0);trolley(-9,5,-.3,1);for(let i=0;i<6;i++)trolley(5.2+i*.22,9,PI/2,0);
 // basket stack + flower buckets by the door
 for(let i=0;i<6;i++)B.box(.45,.25,.32,red,[-3.6,.13+i*.12,8.8],[0,i*.05,0]);for(let i=0;i<5;i++){B.cyl(.18,.14,.35,LM(0x3a6a8a),[6+i*.45,.18,1.2]);for(let k=0;k<6;k++)B.sph(.07,[red,yel,LM(0xff7ab8),LM(0xffffff)][(i+k)%4],[6+i*.45+R(-.1,.1),.5+R(0,.15),1.2+R(-.1,.1)]);}
 // promo displays: can pyramid (off-centre), carton pallets, promo tables, hanging banners
 B.cyl(1.25,1.3,.15,red,[13,.08,-9.6],null,24);{const d=[Math.floor(R(0,64)),Math.floor(R(0,64))];for(let l=0;l<8;l++){const n=8-l;for(let a=0;a<n;a++)for(let b=0;b<n;b++)PL[2].push([13+(a-(n-1)/2)*.19,.16+l*.26,-9.6+(b-(n-1)/2)*.19,2,0,d[(l+a+b)%2]]);}}
 const cartonT=(c)=>ctex(128,128,(x,w,h)=>{x.fillStyle='#c8a070';x.fillRect(0,0,w,h);speck(x,w,h,150,['#b89060','#d8b080'],1,3,.3,.6);x.fillStyle=c;x.fillRect(0,40,w,48);x.fillStyle='#fff';x.beginPath();x.arc(64,64,16,0,7);x.fill();x.strokeStyle='rgba(90,60,30,.5)';x.lineWidth=3;x.strokeRect(2,2,w-4,h-4);});
 const CART=['#e0262e','#2a7ad8','#3aa84a','#f08a2a'].map(c=>LM(0xffffff,{map:cartonT(c)}));
 for(const[x,z,k]of[[-4.2,-8.9,0],[7,-8.5,1],[-4.5,1,2]]){B.box(1.2,.14,1,wood,[x,.07,z]);for(let l=0;l<4;l++)for(let a=0;a<3;a++)for(let b=0;b<2;b++)B.box(.38,.3,.46,CART[(k+l+a)%4],[x-.4+a*.4,.3+l*.31,z-.24+b*.48]);}
 for(const[x,z]of[[6.5,1.5],[-1,-10.2]]){B.box(1.8,.8,1,wood,[x,.4,z]);for(let i=0;i<18;i++)PL[[2,4,1][i%3]].push([x-.7+(i%6)*.28,.8,z-.3+Math.floor(i/6)*.3,1,R(0,6),Math.floor(R(0,64))]);}
 for(let i=0;i<3;i++){const x=-6+i*7;B.box(3,1.4,.05,ICN[(i*2+1)%9],[x,4.9,-5]);for(const a of[-1.3,1.3])B.cyl(.01,.01,1.5,steel,[x+a,6.3,-5]);}
 // round promo island (orbit focus): two tiers of fruit, striped skirt, little flag
 {const ix=2,iz=-2,sk=LM(0xffffff,{map:ctex(256,32,(x,w,h)=>{for(let i=0;i<16;i++){x.fillStyle=i%2?'#e0262e':'#fff4e0';x.fillRect(i*16,0,16,h);}},[4,1])});B.cyl(.95,.95,.7,sk,[ix,.35,iz],null,32);B.cyl(1.02,1.02,.06,wood,[ix,.73,iz],null,32);B.cyl(.55,.6,.42,wood,[ix,.97,iz],null,24);B.cyl(.62,.62,.05,wood,[ix,1.2,iz],null,24);
  const FR=[0xf08a1a,0xd8282e,0x8ac83a,0xf2d23a];for(let k=0;k<70;k++){const a=k*2.4,r=.35+(k%3)*.18;B.sph(.11,GL(FR[k%4],.35),[ix+Math.cos(a)*r,.86,iz+Math.sin(a)*r]);}for(let k=0;k<26;k++){const a=k*2.4,r=.12+(k%3)*.15;B.sph(.1,GL(FR[(k+1)%4],.35),[ix+Math.cos(a)*r,1.32,iz+Math.sin(a)*r]);}
  B.cyl(.02,.02,1.3,steel,[ix,1.85,iz]);B.box(.9,.55,.04,ICN[2],[ix,2.3,iz]);}
 // ---------- floor dressing near every cam (no words) ----------
 {const flr=(g,m,p,ry=0)=>{const me=new THREE.Mesh(g.rotateX(-PI/2),m);me.position.set(...p);me.rotation.y=ry;me.receiveShadow=true;P.add(me);};
  const dotM=[0x3aa84a,0x2a7ad8,0xe0262e,0xffd23a].map(c=>LM(0xffffff,{map:ctex(64,64,(x,w,h)=>{x.fillStyle='#f6f2e8';x.beginPath();x.arc(32,32,31,0,7);x.fill();x.fillStyle='#'+c.toString(16).padStart(6,'0');x.beginPath();x.arc(32,32,27,0,7);x.fill();x.fillStyle='#f6f2e8';x.beginPath();x.moveTo(20,22);x.lineTo(46,32);x.lineTo(20,42);x.fill();}),transparent:true}));
  for(let i=0;i<8;i++){const x=-21+i*6;for(let z=-31;z<-13;z+=5.5)flr(new THREE.CircleGeometry(.42,24),dotM[(i+Math.round(z))&3],[x-.3,.013,z+(i%2)*2],PI/2);}
  const basket=(x,z,ry,full)=>{place2(x,z,ry,(Q,R0)=>{B.a(new THREE.BoxGeometry(.48,.24,.32,3,2,2),wire,Q(0,.13,0),R0);B.box(.5,.03,.34,red,Q(0,.25,0),R0);B.box(.48,.02,.32,red,Q(0,.01,0),R0);for(const d of[-.1,.1])B.box(.03,.02,.3,dark,Q(d,.36,0),[0,R0[1],0]);if(full)for(let k=0;k<4;k++){const q=Q(R(-.15,.15),.05,R(-.08,.08));PL[[0,2,3,4][k]].push([q[0],q[1],q[2],.85,R(0,6.3),Math.floor(R(0,64))]);}});};
  const place2=(x,z,ry,f)=>{const c=Math.cos(ry),s=Math.sin(ry);f((a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c],[0,ry,0]);};
  const cage=(x,z,ry)=>{place2(x,z,ry,(Q,R0)=>{B.box(.75,.06,.6,steel,Q(0,.12,0),R0);for(const a of[-.36,.36])B.a(new THREE.BoxGeometry(.02,1.5,.58,1,8,6),wire,Q(a,.9,0),R0);for(const a of[-.3,.3])for(const d of[-.24,.24])B.cyl(.05,.05,.04,dark,Q(a,.05,d),[PI/2,R0[1],0],8);for(let l=0;l<3;l++)for(let k=0;k<2;k++)B.box(.32,.3,.5,CART[(l+k)%4],Q(-.17+k*.34,.3+l*.31,0),[0,R0[1]+R(-.08,.08),0]);});};
  const wetSign=(x,z,ry)=>{place2(x,z,ry,(Q,R0)=>{for(const d of[-1,1])B.box(.32,.62,.02,GL(0xffd23a,.4),Q(0,.3,d*.09),[d*.28,R0[1],0]);B.box(.2,.18,.005,LM(0x30333a),Q(0,.36,.18),[.28,R0[1],0]);});};
  // aisle cams: basket, stock cage, cartons, wet-floor sign
  basket(-15.4,-16.6,.4,1);cage(-13.2,-20.5,0);for(let k=0;k<3;k++)B.box(.5,.36,.4,CART[k],[-16.9,.18+k*.36,-19.2],[0,R(-.2,.2),0]);wetSign(-15.0,-25,.6);
  basket(-21.6,-21.5,1.2,1);for(let k=0;k<2;k++)B.box(.5,.36,.4,CART[k+1],[-22.7,.18+k*.36,-24.0],[0,.3*k,0]);
  // fridge walk: blue floor band, crates of bottles, mop bucket
  B.box(56,.01,.6,LM(0x2a7ad8),[0,.011,Z0+1.45]);B.box(56,.01,.08,LM(0xf6f2e8),[0,.012,Z0+1.8]);
  for(const x of[-17,-11.4,-6]){B.box(.6,.3,.42,GL(0x2a7ad8,.4),[x,.15,Z0+2.3],[0,R(-.2,.2),0]);for(let k=0;k<12;k++)PL[3].push([x-.22+(k%4)*.15,.3,Z0+2.17+Math.floor(k/4)*.13,1,R(0,6.3),Math.floor(R(0,64))]);}
  {const x=-14,z=Z0+2.5;B.cyl(.22,.18,.32,GL(0xffd23a,.4),[x,.16,z],null,16);B.cyl(.012,.012,1.2,steel,[x+.05,.7,z],[.15,0,.1],6);}
  // checkout queue: stanchions with belts, floor dots, basket stack
  for(let i=0;i<4;i++){const x=-25+i*5.5+1.1;for(const z of[-1.2,.2])B.cyl(.03,.03,.95,steel,[x,.48,z]);for(const z of[-1.2,.2])B.cyl(.16,.18,.04,dark,[x,.02,z],null,14);B.box(.025,.06,1.4,[red,blu,grn,yel][i],[x,.88,-.5]);flr(new THREE.CircleGeometry(.3,24),dotM[i],[x-1.1,.013,-.8],PI/2);}
  for(let i=0;i<5;i++)B.box(.5,.26,.34,red,[-27.6,.13+i*.13,-1.8],[0,i*.06,0]);basket(-21.2,-.9,.9,1);
  // aisle lane stripes + more floor stock (bottom third of the aisle cams)
  for(let i=0;i<8;i++){const x=-21+i*6;B.box(.12,.01,21,LM([0x3aa84a,0x2a7ad8,0xe0262e,0xffd23a][i%4]),[x+.35,.012,-23.2]);B.box(.05,.01,21,LM(0xf6f2e8),[x+.52,.012,-23.2]);}
  for(const[x,z,k]of[[-16.9,-12.9,0],[-13.0,-14.2,1],[-22.75,-16.2,2],[-22.8,-19.6,3],[-22.7,-24.6,1],[-22.75,-28,0]])for(let l=0;l<2;l++)B.box(.46,.32,.38,CART[(k+l)%4],[x,.16+l*.32,z+l*.03],[0,R(-.15,.15),0]);
  basket(-13.4,-12.6,-.5,1);B.box(.6,.05,.4,LM(0xc8a070),[-21.3,.03,-18.0],[0,.3,0]);B.box(.6,.05,.4,LM(0xc8a070),[-21.25,.08,-17.95],[0,.5,0]);
  // entrance: bottle-pack pallet, basket stack, big arrow decal, flower bucket stand
  B.box(1.2,.14,1,wood,[-2.2,.07,4.4]);for(let a=0;a<3;a++)for(let b=0;b<2;b++)for(let l=0;l<2;l++){const x=-2.6+a*.4,z=4.15+b*.5,y=.3+l*.3;B.box(.38,.28,.46,LM(0xdfeaf2),[x,y,z]);for(let k=0;k<6;k++)PL[3].push([x-.12+(k%3)*.12,y-.13,z-.12+Math.floor(k/3)*.24,.85,0,Math.floor(R(0,64))]);}
  for(let i=0;i<7;i++)B.box(.45,.25,.32,[red,grn][i%2],[3.7,.13+i*.12,4.7],[0,i*.05,0]);
  {const g=new THREE.ShapeGeometry(new THREE.Shape([[-.5,-1],[.5,-1],[.5,.2],[1,.2],[0,1.2],[-1,.2],[-.5,.2]].map(p=>new THREE.Vector2(...p))));flr(g,LM(0x3aa84a),[.9,.013,4.2],0);}
  for(let i=0;i<5;i++)flr(new THREE.CircleGeometry(.3,24),dotM[i%4],[-.6+i*.75,.013,2.2+(i%2)*.4],PI/2);
  // centre of the store (orbit + top view): ring decal, drinks bin, cereal dump bin, can pyramid, more trolleys
  {const ring=ctex(256,256,(x,w,h)=>{['#3aa84a','#f6f2e8','#ffd23a','#f6f2e8','#e0262e','#f6f2e8','#2a7ad8'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(128,128,128-i*14,0,7);x.fill();});x.globalCompositeOperation='destination-out';x.beginPath();x.arc(128,128,30,0,7);x.fill();});
   flr(new THREE.CircleGeometry(3.2,48),LM(0xffffff,{map:ring,transparent:true}),[-3,.012,-6]);
   B.cyl(.9,.95,.75,blu,[-5.6,.38,-3.6],null,28);B.cyl(.97,.97,.06,white,[-5.6,.77,-3.6],null,28);for(let k=0;k<40;k++){const a=k*2.4,r=.15+(k%4)*.2;PL[3].push([-5.6+Math.cos(a)*r,.78,-3.6+Math.sin(a)*r,1,R(0,6),Math.floor(R(0,64))]);}
   B.box(1.6,.7,1.1,yel,[.4,.35,-8.4]);B.box(1.66,.06,1.16,red,[.4,.72,-8.4]);for(let k=0;k<14;k++)PL[0].push([.4-.6+(k%7)*.2,.62,-8.4-.25+Math.floor(k/7)*.5,1,R(-.4,.4)+PI/2,Math.floor(R(0,64)),1]);
   B.cyl(.9,.95,.12,red,[-6.8,.06,-4.6],null,24);{const d=[Math.floor(R(0,64)),Math.floor(R(0,64))];for(let l=0;l<6;l++){const n=6-l;for(let a=0;a<n;a++)for(let b=0;b<n;b++)PL[2].push([-6.8+(a-(n-1)/2)*.19,.12+l*.26,-4.6+(b-(n-1)/2)*.19,2,0,d[(l+a+b)%2]]);}}
   trolley(-.8,-3.4,2.3,1);trolley(-4.4,-9.6,-.6,0);basket(-1.4,-6.9,.8,1);basket(-4.8,-5.4,2.0,0);
   for(const[x,z]of[[-8.2,-6.2],[1.6,-5.4]]){B.box(1.1,.12,.9,wood,[x,.06,z]);for(let l=0;l<3;l++)for(let a=0;a<2;a++)B.box(.48,.3,.4,CART[(l+a)%4],[x-.26+a*.52,.28+l*.31,z],[0,R(-.08,.08),0]);}}
  // entrance mat
  flr(new THREE.PlaneGeometry(4.2,2.2),LM(0xffffff,{map:ctex(128,64,(x,w,h)=>{x.fillStyle='#2e3138';x.fillRect(0,0,w,h);x.fillStyle='#3aa84a';x.fillRect(4,4,w-8,6);x.fillRect(4,h-10,w-8,6);for(let i=12;i<w-8;i+=8){x.fillStyle='#3c4048';x.fillRect(i,14,4,h-28);}})}),[0,.013,7.6]);
  // car park: puddles, a trolley, shopping bags, cones, drain
  const pudM=new THREE.MeshStandardMaterial({color:0x40464e,roughness:.02,metalness:.6,envMap:ENV,envMapIntensity:1,transparent:true,opacity:.7});
  for(const[x,z]of[[15.2,35.6],[17.8,33.2],[13.8,31.8]]){const g=new THREE.CircleGeometry(.6,20),p=g.attributes.position;for(let i=1;i<p.count;i++){const a=Math.atan2(p.getY(i),p.getX(i)),k=1+.3*Math.sin(a*3+x)+.15*Math.sin(a*5+z);p.setXY(i,p.getX(i)*k,p.getY(i)*k*.6);}flr(g,pudM,[x,.035,z]);}
  trolley(15.1,35.6,.5,1);for(const[x,z,c]of[[15.6,34.6,0xf4f0e6],[15.9,34.9,0x3aa84a]]){B.box(.36,.42,.2,LM(c),[x,.21,z],[0,.4,0]);for(let k=0;k<2;k++)PL[k?4:0].push([x+R(-.08,.08),.4,z,.9,R(0,6),Math.floor(R(0,64))]);}
  for(const[x,z]of[[18.3,32.2],[18.6,30.9]]){B.cyl(.03,.17,.55,GL(0xff6a1a,.35),[x,.3,z],null,14);B.cyl(.12,.15,.08,LM(0xf4f4f0),[x,.32,z],null,14);B.box(.42,.04,.42,dark,[x,.02,z]);}
  B.box(.7,.02,.5,LM(0x2a2c30),[16.1,.04,33.6]);}
 // instanced goods
 PL.forEach((L,k)=>inst(PG[k],PM[k],L));
 const FG=[new THREE.SphereGeometry(.068,10,8),new THREE.SphereGeometry(.07,8,6),new THREE.TorusGeometry(.11,.026,6,10,PI*.75),new THREE.SphereGeometry(.075,7,5)];
 fruit.forEach((L,k)=>{if(L.length)scat(P,FG[k],GL(0xffffff,k===3?.6:.3,.05),L.length,i=>L[i],0);});
 // ---------- outside: sunny car park, trees, road, houses, hills ----------
 terra(P,{w:900,d:900,cx:0,cz:0,sx:160,sz:160,h:(x,z)=>{const r=Math.max(Math.abs(x)-90,0)+Math.max(z-110,0)+Math.max(-z-90,0);return Math.min(r*.15,25)+nz(x,z)*1.2*cl(r/30)-.05;},col:(x,z)=>nz(x*2,z*2)>.5?0x8ab85a:0x7aa84a,tex:TX.grass,rep:150});
 const lotT=ctex(512,512,(x,w,h)=>{x.fillStyle='#5a5c60';x.fillRect(0,0,w,h);speck(x,w,h,3000,['#6a6c70','#4a4c50','#72706a'],1,4,.2,.6);x.fillStyle='#f4f4ee';for(let i=0;i<8;i++){x.fillRect(i*64,0,4,150);x.fillRect(i*64,362,4,150);}},[1,1]);
 const lot=new THREE.Mesh(new THREE.PlaneGeometry(160,64).rotateX(-PI/2),LM(0xffffff,{map:rep(lotT,7.7,2)}));lot.position.set(0,.02,44);lot.receiveShadow=true;P.add(lot);
 B.box(160,.15,4,LM(0xffffff,{map:rep(TXS.pave,80,2)}),[0,.075,12]);for(const s of[-1,1]){B.box(4,.12,54,LM(0xffffff,{map:rep(TXS.pave,2,27)}),[s*32.4,.06,-15]);}B.box(68.8,.12,4,LM(0xffffff,{map:rep(TXS.pave,34,2)}),[0,.06,-42.4]);
 const road=new THREE.Mesh(new THREE.PlaneGeometry(800,10).rotateX(-PI/2),LM(0x4a4c52,{map:rep(TX.ballast,200,3)}));road.position.set(0,.03,82);P.add(road);for(let x=-390;x<400;x+=8)B.box(4,.01,.18,LM(0xf4f4ee),[x,.04,82]);
 // shaped cars (extruded profiles, glass, arches, lights, mirrors)
 const VH={tyre:LM(0x1c1c1e),hub:GL(0xd8dce2,.3,.8),gl:GL(0x1e2c3a,.05,.6),arch:LM(0x222428),hl:new THREE.MeshBasicMaterial({color:new THREE.Color(1.3,1.25,1.1)}),tl:new THREE.MeshBasicMaterial({color:new THREE.Color(1.2,.1,.08)}),trim:GL(0x2a2c30,.4,.3)};
 const prof=(pts,W,bev)=>new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))),{depth:W-2*bev,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:4}).translate(0,0,-(W-2*bev)/2);
 const wheel=(Q,R0,a,sd,wr,W)=>{B.a(new THREE.CylinderGeometry(wr*1.2,wr*1.2,.02,22,1,false,PI/2,PI).rotateX(PI/2),VH.arch,Q(a,wr,sd*(W/2+.012)),R0);B.a(new THREE.CylinderGeometry(wr,wr,.28,26).rotateX(PI/2),VH.tyre,Q(a,wr,sd*(W/2-.11)),R0);B.a(new THREE.CylinderGeometry(wr*.55,wr*.55,.04,18).rotateX(PI/2),VH.hub,Q(a,wr,sd*(W/2+.04)),R0);};
 const veh=(x,z,ry,o)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c],R0=[0,ry,0],W=o.W;B.a(prof(o.body,W,.08),o.mat,Q(0,0,0),R0);B.a(prof(o.glass,W+.05,0),VH.gl,Q(0,0,0),R0);
  for(const a of o.wheels)for(const sd of[-1,1])wheel(Q,R0,a,sd,o.wr,W);
  for(const sd of[-1,1]){B.box(.06,.14,.34,VH.hl,Q(o.front,o.hy,sd*(W/2-.28)),R0);B.box(.06,.16,.3,VH.tl,Q(o.rear,o.ty,sd*(W/2-.25)),R0);B.box(.06,.05,.24,VH.trim,Q(o.mir[0],o.mir[1]-.08,sd*(W/2+.08)),R0);B.box(.1,.16,.16,o.mat,Q(o.mir[0],o.mir[1],sd*(W/2+.2)),R0);}
  B.box(.14,.2,W+.04,VH.trim,Q(o.front+.02,.38,0),R0);B.box(.14,.2,W+.04,VH.trim,Q(o.rear-.02,.38,0),R0);B.box(.05,.16,W*.45,VH.trim,Q(o.front,.62,0),R0);};
 const sedan=(x,z,ry,m)=>veh(x,z,ry,{W:1.78,wr:.33,mat:m,wheels:[1.32,-1.32],front:2.12,rear:-2.12,hy:.68,ty:.74,mir:[.7,.98],body:[[-2.12,.3],[2.1,.3],[2.18,.62],[2.05,.8],[1.1,.92],[.45,1.36],[-.95,1.38],[-1.75,.98],[-2.18,.9]],glass:[[1.02,.95],[.47,1.31],[-.9,1.33],[-1.62,.97]]});
 const hatch=(x,z,ry,m)=>veh(x,z,ry,{W:1.72,wr:.32,mat:m,wheels:[1.18,-1.18],front:1.86,rear:-1.86,hy:.68,ty:.85,mir:[.55,.98],body:[[-1.86,.3],[1.84,.3],[1.92,.62],[1.75,.82],[.95,.95],[.35,1.42],[-1.55,1.44],[-1.88,1.05]],glass:[[.88,.98],[.37,1.37],[-1.45,1.39],[-1.76,1.02]]});
 const van=(x,z,ry,m)=>veh(x,z,ry,{W:1.9,wr:.36,mat:m,wheels:[1.55,-1.5],front:2.45,rear:-2.45,hy:.75,ty:.9,mir:[1.25,1.25],body:[[-2.45,.32],[2.4,.32],[2.48,.75],[2.3,.95],[1.6,1.2],[1.1,1.9],[-2.4,1.95],[-2.48,1.6]],glass:[[1.5,1.22],[1.12,1.85],[.4,1.86],[.4,1.22]]});
 const CC=[0xe0262e,0x2a7ad8,0xf4f4f4,0x2a2a2e,0xffd23a,0x3aa84a,0x9aa0aa,0xf08a2a].map(c=>GL(c,.2,.3));
 for(const row of[22,38,56,72])for(let i=0;i<20;i++){const x=-76+i*8+.5;if(rnd()<.35)continue;const k=rnd();(k<.45?sedan:k<.85?hatch:van)(x,row+(rnd()<.5?-2.6:2.6),PI/2+(rnd()<.5?0:PI),CC[Math.floor(R(0,8))]);}
 const isl=LM(0x6a9a4a,{map:rep(TX.grass,60,1)});for(const row of[30,46,64]){B.box(150,.2,2,isl,[0,.1,row]);for(const d of[-1.05,1.05])B.box(150,.24,.12,LM(0xd8d8d0),[0,.12,row+d]);}const lt=[];for(const row of[30,46,64])for(let x=-70;x<=70;x+=14){lt.push([x+3,0,row,R(.9,1.2),R(0,6),[0x4a8a3a,0x5a9a3a,0x3a7a2a][Math.floor(R(0,3))]]);}
 for(const row of[30,46,64])for(let x=-63;x<=63;x+=28){B.cyl(.1,.14,9,steel,[x,4.5,row]);for(const a of[-1,1]){B.box(1.4,.1,.12,steel,[x+a*.7,9,row]);B.box(.9,.2,.5,LM(0xe8ecf0),[x+a*1.4,8.95,row]);}}
 grass(P,3000,[-75,75,28,66],()=>.2,()=>0x7aa84a,{skip:(x,z)=>Math.min(Math.abs(z-30),Math.abs(z-46),Math.abs(z-64))>.9});
 for(let i=0;i<6;i++)trolley(20+i*.25,30.5,PI/2,0);B.box(2.4,.05,1.2,LM(0x9a9a92),[21,.0,30.5]);for(const d of[-.65,.65])B.box(2.6,.9,.05,steel,[21,.5,30.5+d]);
 for(let i=0;i<160;i++){const x=R(-260,260),z=rnd()<.5?R(90,200):R(-200,-45);if(Math.abs(x)<40&&z<0&&z>-60)continue;lt.push([x,0,z,R(1,1.6),R(0,6),[0x4a8a3a,0x5a9a3a,0x6aa84a,0x3a7a2a][Math.floor(R(0,4))]]);}
 for(let i=0;i<70;i++){const x=R(-240,240),z=rnd()<.5?R(-35,40):R(60,75);if(Math.abs(x)<82)continue;lt.push([x,0,z,R(1,1.5),R(0,6),[0x4a8a3a,0x5a9a3a][i%2]]);}
 trees(P,lt);
 const hw=[LM(0xf4ecd8),LM(0xd8e6f0),LM(0xf0d8c0),LM(0xe0ecd4)],hr=LM(0xffffff,{map:rep(TXS.roofT,.6,.6)});for(let i=0;i<34;i++){const x=-180+i*11+R(-2,2),z=R(94,104);gable(B,x,0,z,R(7,9),R(6,8),R(3.5,5.5),hw[i%4],hr,PI,{door:0,chim:rnd()<.4,rh:R(2,2.8)});}
 // pylon sign (colour blocks) + planters by the entrance
 B.box(.6,10,.6,LM(0x3a3e46),[-34,5,16]);B.box(4,3,.5,red,[-34,10,16]);B.box(3.4,1,.52,yel,[-34,10,16]);B.sph(.7,grn,[-34,10.2,16.3],[1,1,.3]);
 for(const x of[-9,9]){B.box(3,.6,1,LM(0xd8d0c4,{map:TX.stone}),[x,.3,13.2]);for(let i=0;i<8;i++)B.sph(R(.25,.35),LM(0x5a9a4a,{map:TX.leaf}),[x-1.2+i*.34,.75,13.2+R(-.2,.2)]);for(let i=0;i<10;i++)B.sph(.07,[red,yel,LM(0xffffff)][i%3],[x-1.3+i*.29,.95,13.0]);}
 B.done(P,INK1,[wire,lightM,fIn,VH.gl,VH.hl,VH.tl]);
 const gg=GB.done(P,null);gg.traverse(o=>{o.castShadow=false;o.receiveShadow=false;});
 const brd=birds(P,8,[0,0,40],50,22,0x3a3a3a,1.2);
 S.tick=t=>{mist.forEach(f=>f(t));brd(t);};
 S.spots={entrance:[0,0,7.5],aisle:[-15,0,-22],produce:[17.5,0,-.7],checkout:[-24,0,5],fridges:[0,0,-37],bakery:[27,0,-20],carPark:[2,0,30],trolleys:[5.5,0,9]};
 S.cams={
  aisleLow:[[-16.4,1.15,-10.2],[-16.3,1.2,-14.5],[-15.6,1.45,-38],[-15.6,1.55,-38],40,14],
  shelfSlide:[[-20.2,1.25,-14.5],[-20.2,1.25,-26],[-21.2,1.05,-15.5],[-21.2,1.05,-27],46,16],
  produceGlide:[[8.2,1.3,9],[8.2,1.4,-1],[20,.9,-6],[22,.9,-12],44,14],
  fridgeWalk:[[-20,1.45,-35.6],[-8,1.45,-35.6],[-18.5,1.25,-39.6],[-6.5,1.25,-39.6],46,12],
  checkouts:[[-27.5,2.8,-2.5],[-27,2.6,-1],[-12,1.2,9],[-8,1.2,9],42,10],
  doorsIn:[[.9,1.75,8.2],[.6,1.7,1.5],[2,1.1,-6],[1,1.2,-20],46,12],
  highStore:[[26,6.4,9],[23.5,6,7],[4,0,-10],[2,0,-12],46,8],
  carPark:[[16.5,1.2,41],[16.5,1.4,34],[0,2.5,8],[0,2.8,6],44,10]};
 S.orbit={c:[-3,1.3,-6],r:7.6,h:.55};
});
