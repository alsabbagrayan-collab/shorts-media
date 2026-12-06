// ===== Art forger Short in the new style: shared cast, paintings, places, timeline helpers (lead owns this file) =====
const people=[],pets=[];const dust=G(scene);
const FW=words;const T0=(s,n=0)=>ph(s,n);        // word time of a phrase, from words.json (forger voice)
// places (built once, toggled per shot)
const PL2={};for(const n of['museum','street','office','diner','classroom','night','lab'])PL2[n]=(()=>{const g=G(scene);const r=SCN[n](g);r.g=g;g.visible=false;return r;})();
function place(n,t){for(const k2 in PL2)PL2[k2].g.visible=k2===n;const S=PL2[n];env(S.env||'day');rim.intensity=2.2;rim.color.set(0xffc98a);fill.intensity=.55;if(S.update)S.update(t);return S;}
// cast: the forger is always the same brown-suit man with glasses and grey hair
const F2={forger:pup(OUTFIT.forger),priest:pup({...OUTFIT.forger,coat:'#1c1c22',collar:'round',collarC:'#f4f1ea',tie:0,lapel:0,pocketSq:0}),
  director:pup(OUTFIT.businesswoman||OUTFIT.woman),curator:pup({...OUTFIT.forger,coat:'#2f4f7f',hairS:'short',hair:'#3a2414',glasses:0,tie:'#e8c14a'}),
  guard:pup(OUTFIT.police),registrar:pup(OUTFIT.grandma?{...OUTFIT.businesswoman,hair:'#5a3a22'}:OUTFIT.woman),cop:pup(OUTFIT.police),kid:pup(OUTFIT.kid),chef:pup(OUTFIT.chef)};
const F2ALL=Object.values(F2);
F2ALL.forEach(P=>{P.pl.castShadow=true;P.pl.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:P.tex,alphaTest:.35,side:THREE.DoubleSide});});
// paintings: framed canvases (kind: 'lady' portrait, 'land' landscape, 'vase' still life, 'abs' abstract); returns a group you can hold or hang
function paintTex(kind,stain=0){return ctex(256,320,(x,w,h)=>{
  if(kind==='lady'){x.fillStyle='#3d4a3a';x.fillRect(0,0,w,h);x.fillStyle='#7a2a2a';x.beginPath();x.ellipse(128,300,95,120,0,PI,2*PI);x.fill();x.fillStyle='#e8c9a8';x.beginPath();x.ellipse(128,140,46,58,0,0,2*PI);x.fill();x.fillStyle='#4a2e1c';x.beginPath();x.ellipse(128,112,54,46,0,PI,2*PI);x.fill();x.fillRect(74,112,20,70);x.fillRect(162,112,20,70);x.fillStyle='#2a1a12';x.fillRect(110,140,8,5);x.fillRect(138,140,8,5);x.fillStyle='#b05050';x.fillRect(118,172,20,5);}
  else if(kind==='land'){const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f2b56b');g.addColorStop(.5,'#f6d9a8');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#e8a050';x.beginPath();x.arc(170,120,26,0,2*PI);x.fill();x.fillStyle='#3d6a3a';x.beginPath();x.moveTo(0,200);for(let i=0;i<=8;i++)x.lineTo(i*32,170+((i*37)%30));x.lineTo(w,h);x.lineTo(0,h);x.fill();x.fillStyle='#2f5a7a';x.fillRect(0,250,w,30);}
  else if(kind==='vase'){x.fillStyle='#2a2a3a';x.fillRect(0,0,w,h);x.fillStyle='#c98a3a';x.beginPath();x.ellipse(128,230,50,60,0,0,2*PI);x.fill();x.fillRect(110,150,36,40);for(const[a,b,c]of[[100,120,'#e04848'],[150,110,'#f2c230'],[128,90,'#e8e0d0'],[90,150,'#d06aa0'],[165,145,'#e04848']]){x.fillStyle=c;x.beginPath();x.arc(a,b,18,0,2*PI);x.fill();}}
  else{x.fillStyle='#f4efe4';x.fillRect(0,0,w,h);for(const[c,a,b,cw,ch]of[['#e53935',30,40,90,110],['#1e63c9',140,60,80,70],['#f2c230',60,180,120,60],['#141414',170,170,40,120]]){x.fillStyle=c;x.fillRect(a,b,cw,ch);}x.strokeStyle='#141414';x.lineWidth=8;x.beginPath();x.moveTo(0,160);x.lineTo(w,160);x.moveTo(130,0);x.lineTo(130,h);x.stroke();}
  if(stain){x.fillStyle=`rgba(110,70,25,${.35*stain})`;for(let i=0;i<14;i++){x.beginPath();x.arc(40+((i*53)%180),40+((i*97)%240),20+(i%5)*9,0,2*PI);x.fill();}x.fillStyle=`rgba(80,50,20,${.25*stain})`;x.fillRect(0,0,w,h);}});}
function painting(kind,o={}){const g=G(scene),fw=o.w||.62,fh=fw*1.25;const fr=new THREE.Mesh(new THREE.BoxGeometry(fw+.09,fh+.09,.05),TBM(0xb8862b));fr.add(new THREE.Mesh(new THREE.BoxGeometry(fw+.11,fh+.11,.052),OUTM));g.add(fr);
  const cv=new THREE.Mesh(new THREE.PlaneGeometry(fw,fh),new THREE.MeshBasicMaterial({map:paintTex(kind,o.stain||0)}));cv.position.z=.027;g.add(cv);g.kind=kind;g.cv=cv;g.visible=false;return g;}
const PT2={lady:painting('lady'),land:painting('land'),vase:painting('vase'),abs:painting('abs'),lady2:painting('lady')};
// hold a painting in front of a puppet's chest with both hands (call after prun)
function holdPaint(P,pg,o={}){pg.visible=true;P.pl.updateMatrixWorld(true);pg.position.copy(P.pl.localToWorld(new THREE.Vector3(o.dx||0,o.dy??-.34,.07)));P.pl.getWorldQuaternion(pg.quaternion);pg.scale.setScalar(o.s||.55);}   // painting held at chest height in front of the card
function hideAll2(){F2ALL.forEach(p=>p.g.visible=false);Object.values(PT2).forEach(p=>p.visible=false);}
['free','again','priest','Cadillac','sister','fake','coffee','loved','thirty','six','mistake','2008','copies','arrest','dollar','Nothing.','crime.','name.'].forEach(w=>SK.KEY.add(clean(w)));
