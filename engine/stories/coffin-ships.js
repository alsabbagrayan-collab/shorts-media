// Coffin ships re-cut (Dec 11): plimsoll-line.js with the train-formula hook (the crazy action first, the turn at about 9 s, 1870 only after it).
// The shots are plimsoll-line's, played on their old clock: OLD(t) maps the new voice's time to the old one (hook segments below, then word by word).
// build: python3 tools/buildS.py work/lib.js work/puppet.js stories/coffin-ships.js   (words: stories/coffin-ships.words.json)
const OLDW=[{"w":"In","s":0.0,"e":0.16},{"w":"1870,","s":0.16,"e":1.17},{"w":"a","s":1.35,"e":1.42},{"w":"sunk","s":1.42,"e":1.81},{"w":"ship","s":1.81,"e":2.13},{"w":"paid","s":2.13,"e":2.34},{"w":"its","s":2.34,"e":2.52},{"w":"owner","s":2.52,"e":2.73},{"w":"more","s":2.73,"e":3.07},{"w":"than","s":3.07,"e":3.22},{"w":"a","s":3.22,"e":3.26},{"w":"safe","s":3.26,"e":3.67},{"w":"one.","s":3.67,"e":3.94},{"w":"So","s":4.34,"e":4.65},{"w":"owners","s":4.65,"e":5.05},{"w":"loaded","s":5.05,"e":5.51},{"w":"rotten","s":5.51,"e":5.89},{"w":"ships","s":5.89,"e":6.28},{"w":"until","s":6.28,"e":6.56},{"w":"waves","s":6.56,"e":6.96},{"w":"washed","s":6.96,"e":7.45},{"w":"over","s":7.45,"e":7.61},{"w":"the","s":7.61,"e":7.72},{"w":"deck,","s":7.72,"e":8.11},{"w":"and","s":8.11,"e":8.29},{"w":"sent","s":8.29,"e":8.59},{"w":"them","s":8.59,"e":8.73},{"w":"out","s":8.73,"e":8.9},{"w":"anyway.","s":8.9,"e":9.39},{"w":"On","s":9.65,"e":9.8},{"w":"purpose.","s":9.8,"e":10.49},{"w":"The","s":10.84,"e":10.92},{"w":"trick","s":10.92,"e":11.39},{"w":"was","s":11.39,"e":11.61},{"w":"insurance.","s":11.61,"e":12.44},{"w":"Insure","s":12.83,"e":13.29},{"w":"a","s":13.29,"e":13.32},{"w":"leaky","s":13.32,"e":13.66},{"w":"ship","s":13.66,"e":13.98},{"w":"for","s":13.98,"e":14.13},{"w":"big","s":14.13,"e":14.53},{"w":"money.","s":14.53,"e":14.98},{"w":"If","s":15.21,"e":15.32},{"w":"it","s":15.32,"e":15.43},{"w":"sinks,","s":15.43,"e":15.92},{"w":"you","s":16.09,"e":16.22},{"w":"get","s":16.22,"e":16.38},{"w":"paid.","s":16.38,"e":16.8},{"w":"Sailors","s":17.25,"e":17.7},{"w":"called","s":17.7,"e":17.96},{"w":"them","s":17.96,"e":18.13},{"w":"coffin","s":18.13,"e":18.68},{"w":"ships.","s":18.68,"e":19.12},{"w":"Refuse","s":19.51,"e":19.91},{"w":"to","s":19.91,"e":19.99},{"w":"board","s":19.99,"e":20.29},{"w":"one,","s":20.29,"e":20.64},{"w":"and","s":20.73,"e":20.87},{"w":"you","s":20.87,"e":20.99},{"w":"could","s":20.99,"e":21.14},{"w":"go","s":21.14,"e":21.29},{"w":"to","s":21.29,"e":21.36},{"w":"jail.","s":21.36,"e":21.91},{"w":"Then","s":22.59,"e":22.9},{"w":"Samuel","s":22.9,"e":23.44},{"w":"Plimsoll","s":23.44,"e":24.0},{"w":"had","s":24.0,"e":24.17},{"w":"an","s":24.17,"e":24.28},{"w":"idea","s":24.28,"e":24.71},{"w":"that","s":24.71,"e":24.88},{"w":"sounded","s":24.88,"e":25.4},{"w":"too","s":25.4,"e":25.67},{"w":"simple.","s":25.67,"e":26.22},{"w":"Paint","s":26.75,"e":27.0},{"w":"a","s":27.0,"e":27.04},{"w":"line","s":27.04,"e":27.46},{"w":"on","s":27.46,"e":27.56},{"w":"the","s":27.56,"e":27.63},{"w":"side","s":27.63,"e":28.01},{"w":"of","s":28.01,"e":28.12},{"w":"every","s":28.12,"e":28.55},{"w":"ship.","s":28.55,"e":28.98},{"w":"Load","s":29.35,"e":29.61},{"w":"it,","s":29.61,"e":29.85},{"w":"and","s":29.95,"e":30.07},{"w":"the","s":30.07,"e":30.13},{"w":"ship","s":30.13,"e":30.4},{"w":"sinks","s":30.4,"e":30.7},{"w":"lower.","s":30.7,"e":31.21},{"w":"Water","s":31.53,"e":31.84},{"w":"over","s":31.84,"e":31.97},{"w":"the","s":31.97,"e":32.05},{"w":"line?","s":32.05,"e":32.49},{"w":"Too","s":32.82,"e":33.04},{"w":"heavy.","s":33.04,"e":33.43},{"w":"It","s":33.64,"e":33.76},{"w":"stays","s":33.76,"e":34.17},{"w":"in","s":34.17,"e":34.31},{"w":"port.","s":34.31,"e":34.69},{"w":"Ship","s":35.24,"e":35.58},{"w":"owners","s":35.58,"e":35.97},{"w":"fought","s":35.97,"e":36.38},{"w":"him.","s":36.38,"e":36.68},{"w":"In","s":37.01,"e":37.1},{"w":"1875,","s":37.1,"e":38.27},{"w":"the","s":38.27,"e":38.36},{"w":"government","s":38.36,"e":38.82},{"w":"dropped","s":38.82,"e":39.23},{"w":"his","s":39.23,"e":39.38},{"w":"law.","s":39.38,"e":39.83},{"w":"So","s":40.18,"e":40.34},{"w":"Plimsoll","s":40.34,"e":40.86},{"w":"stood","s":40.86,"e":41.21},{"w":"up","s":41.21,"e":41.36},{"w":"in","s":41.36,"e":41.48},{"w":"Parliament,","s":41.48,"e":42.01},{"w":"called","s":42.01,"e":42.39},{"w":"them","s":42.39,"e":42.56},{"w":"villains,","s":42.56,"e":43.32},{"w":"and","s":43.32,"e":43.48},{"w":"shook","s":43.48,"e":43.82},{"w":"his","s":43.82,"e":43.99},{"w":"fist","s":43.99,"e":44.37},{"w":"at","s":44.37,"e":44.46},{"w":"the","s":44.46,"e":44.54},{"w":"Speaker.","s":44.54,"e":45.18},{"w":"The","s":45.57,"e":45.64},{"w":"country","s":45.64,"e":46.05},{"w":"took","s":46.05,"e":46.25},{"w":"his","s":46.25,"e":46.38},{"w":"side.","s":46.38,"e":46.85},{"w":"In","s":47.27,"e":47.36},{"w":"1876,","s":47.36,"e":48.5},{"w":"his","s":48.64,"e":48.82},{"w":"line","s":48.82,"e":49.23},{"w":"became","s":49.23,"e":49.68},{"w":"law.","s":49.68,"e":50.2},{"w":"But","s":50.8,"e":51.01},{"w":"owners","s":51.01,"e":51.47},{"w":"got","s":51.47,"e":51.71},{"w":"sneaky.","s":51.71,"e":52.44},{"w":"Some","s":52.75,"e":53.04},{"w":"painted","s":53.04,"e":53.38},{"w":"it","s":53.38,"e":53.5},{"w":"up","s":53.5,"e":53.65},{"w":"on","s":53.65,"e":53.76},{"w":"the","s":53.76,"e":53.82},{"w":"smokestack.","s":53.82,"e":54.68},{"w":"So","s":54.98,"e":55.26},{"w":"the","s":55.26,"e":55.35},{"w":"law","s":55.35,"e":55.62},{"w":"fixed","s":55.62,"e":55.99},{"w":"the","s":55.99,"e":56.09},{"w":"spot,","s":56.09,"e":56.53},{"w":"with","s":56.67,"e":56.81},{"w":"extra","s":56.81,"e":57.23},{"w":"marks","s":57.23,"e":57.56},{"w":"for","s":57.56,"e":57.69},{"w":"fresh","s":57.69,"e":58.07},{"w":"water,","s":58.07,"e":58.53},{"w":"where","s":58.62,"e":58.73},{"w":"ships","s":58.73,"e":59.08},{"w":"float","s":59.08,"e":59.34},{"w":"lower.","s":59.34,"e":59.84},{"w":"Today,","s":60.17,"e":60.61},{"w":"ships","s":60.83,"e":61.13},{"w":"all","s":61.13,"e":61.52},{"w":"over","s":61.52,"e":61.67},{"w":"the","s":61.67,"e":61.75},{"w":"world","s":61.75,"e":62.13},{"w":"still","s":62.13,"e":62.55},{"w":"wear","s":62.55,"e":62.86},{"w":"it.","s":62.86,"e":63.05},{"w":"The","s":63.4,"e":63.47},{"w":"ships","s":63.47,"e":63.83},{"w":"sent","s":63.83,"e":64.09},{"w":"out","s":64.09,"e":64.25},{"w":"to","s":64.25,"e":64.34},{"w":"sink","s":64.34,"e":64.77},{"w":"were","s":64.77,"e":65.01},{"w":"saved","s":65.01,"e":65.51},{"w":"by","s":65.51,"e":65.71},{"w":"a","s":65.71,"e":65.75},{"w":"stripe","s":65.75,"e":66.2},{"w":"of","s":66.2,"e":66.33},{"w":"paint.","s":66.33,"e":66.78},{"w":"Would","s":67.27,"e":67.38},{"w":"you","s":67.38,"e":67.58},{"w":"have","s":67.58,"e":67.68},{"w":"boarded","s":67.68,"e":68.01},{"w":"a","s":68.01,"e":68.05},{"w":"coffin","s":68.05,"e":68.45},{"w":"ship?","s":68.45,"e":68.87}],OLDFIN=OLDW[OLDW.length-1].e+.7;   // plimsoll-line's word timings (its shots run on this clock)
const people=[],pets=[];const dust=G(scene);
const {B:hB,C:hC,S:hS,TT,N:hN,T:TX,tx,O}=LIB.H;
// ---------- palette: navy #1f3a5f, signal red #c8352a, brass gold #f2b84b (mark is white)
const PL={};const place=n=>{for(const k in PL)PL[k].visible=k===n;};
function R0(a,b){return a+(b-a)*rnd();}function PK0(a){return a[Math.floor(rnd()*a.length)];}
const fr=x=>x-Math.floor(x),_as=u=>ez(u)-.045*Math.sin(2*PI*u)*(1-u),V6=(x,y,z,a,b,c)=>[x,y,z,a,b,c];
// ---------- the load line mark (white paint): circle + bar + deck line; ladder version adds the fresh/tropical/winter ticks
function markTex(ladder){return tx(768,384,(q,w,h)=>{q.clearRect(0,0,w,h);q.strokeStyle='#ffffff';q.fillStyle='#ffffff';q.lineWidth=22;q.beginPath();q.arc(250,230,92,0,7);q.stroke();q.fillRect(110,219,280,24);q.fillRect(130,40,240,22);
  q.font='bold 64px Anton';q.textAlign='center';q.fillText('L',118,205);q.fillText('R',382,205);
  if(ladder){q.fillRect(540,70,18,300);for(const[y,l,x2]of[[82,'TF',0],[132,'F',0],[182,'T',1],[232,'S',1],[282,'W',1],[332,'WNA',1]]){const xs=x2?558:466;q.fillRect(xs,y,x2?100:74,16);q.font='bold 34px Anton';q.textAlign=x2?'left':'right';q.fillText(l,x2?670:458,y+16);}}});}
const MT0=markTex(0),MT1=markTex(1);
function addMark(ship,x,y,z,s=1){const g=G(ship,[x,y,z]);const m0=new THREE.Mesh(new THREE.PlaneGeometry(.62*s,.31*s),new THREE.MeshBasicMaterial({map:MT0,transparent:true,depthWrite:false}));const m1=new THREE.Mesh(new THREE.PlaneGeometry(.62*s,.31*s),new THREE.MeshBasicMaterial({map:MT1,transparent:true,depthWrite:false}));
  m0.position.x=.07*s;m1.position.x=.07*s;g.add(m0);g.add(m1);m1.visible=false;const red=new THREE.Mesh(new THREE.RingGeometry(.066*s,.095*s,40),new THREE.MeshBasicMaterial({color:0xff3a2a,transparent:true,opacity:0,depthWrite:false}));red.position.set(-.038*s,-.031*s,.002);g.add(red);
  const wipe=f=>{const c=cl(f);g.scale.set(Math.max(.001,c),1,1);g.position.x=x-(1-c)*.25*s;};g.m0=m0;g.m1=m1;g.red=red;g.wipe=wipe;return g;}
// ---------- rain (thin streaks)
function rain(P,n,box,c){const g=G(P),mt=new THREE.MeshBasicMaterial({color:0xcfd8e6,transparent:true,opacity:.55,depthWrite:false});const gm=new THREE.BoxGeometry(.008,.32,.008);for(let i=0;i<n;i++){const m=new THREE.Mesh(gm,mt);m.u=[rnd(),rnd(),rnd()];m.rotation.z=.25;g.add(m);}
  g.update=t=>g.children.forEach(m=>{const y=box[1]-((m.u[1]*box[1]+t*9)%box[1]);m.position.set(c[0]+(m.u[0]-.5)*box[0]-y*.25,y,c[2]+(m.u[2]-.5)*box[2]);});return g;}
// ---------- foam ring around a hull at the waterline
function foam(P,cx,cz,rx,rz,n=34){const g=G(P),mt=TT(0xf6fbff);for(let i=0;i<n;i++){const a=i/n*PI*2,m=hS(g,R0(.08,.16),0xf6fbff,[cx+Math.cos(a)*rx,.03,cz+Math.sin(a)*rz],null,0,[1.4,.45,1.1]);m.u=[rnd(),a];}g.set=(f,t)=>{g.visible=f>.01;g.children.forEach(m=>{const b=.6+.4*Math.sin(t*6+m.u[0]*9);m.scale.set(1.4*f*b+.001,.45*f*b+.001,1.1*f*b+.001);});};return g;}
// ---------- cargo crates on a ship's deck (local coords), dropped in one by one
function cargo(ship,n){const g=G(ship);const spots=[];for(let i=0;i<n;i++){const r=i%3,c=Math.floor(i/3)%4,l=Math.floor(i/12);spots.push([-.55+c*.42,.6+l*.3,-.22+r*.22]);}
  g.crates=spots.map((p,i)=>{const q=G(g,p);LIB.crate(q,0,0,{w:.3,h:.28,col:PK0([0xc4914f,0xb07a3e,0xd2a061])});q.base=p[1];return q;});
  g.load=(f,t0)=>g.crates.forEach((q,i)=>{const a=i/n,v=cl((f*(1+1.6/n)-a)*n/1.6);q.visible=v>0;q.position.y=q.base+(1-ez(v))*1.4;});return g;}
// ---------- splash drops
function splash(P,n,c,spread=1.2){const g=G(P);for(let i=0;i<n;i++){const m=hS(g,R0(.025,.05),0xeaf6ff,[0,0,0],null,0);m.u=[rnd(),rnd(),rnd()];g.add(m);}
  g.set=(t,on)=>{g.visible=on;g.children.forEach(m=>{const q=fr(m.u[0]+t*1.4);m.position.set(c[0]+(m.u[1]-.5)*spread*2,c[1]+Math.sin(q*PI)*.7*(.5+m.u[2]),c[2]+(m.u[2]-.5)*.5);});};return g;}
// ---------- leak jets from the hull (rotten planks)
function leaks(P,pts){const g=G(P);for(const p of pts)for(let i=0;i<22;i++){const m=hS(g,.016,0x9fd6ee,[0,0,0],null,0,[1,2.2,1]);m.u=[rnd(),p];g.add(m);}
  g.set=(t,on)=>{g.visible=on;g.children.forEach(m=>{const q=fr(m.u[0]+t*1.8),p=m.u[1];m.position.set(p[0]+(m.u[0]-.5)*.05,p[1]+.12*q-.9*q*q,p[2]+q*.55);});};return g;}
// ---------- modern cargo ship (prop, faces +z), ~9 long
function cargoShip(P,x,z,o={}){const g=hN(P,x,z,o);const sh=new THREE.Shape();sh.moveTo(-4.4,-.6);sh.lineTo(3.6,-.6);sh.quadraticCurveTo(4.4,-.5,4.8,.9);sh.lineTo(-4.5,.9);sh.lineTo(-4.4,-.6);
  const e=k=>{const q=new THREE.ExtrudeGeometry(sh,{depth:1.4,bevelEnabled:true,bevelThickness:.04+k,bevelSize:.03+k,bevelSegments:2});q.translate(0,0,-.7);return q;};const hm=add(g,e(0),TT(0x1f3a5f,TX.metal));hm.add(new THREE.Mesh(e(.03),OUTM));
  hB(g,9.2,.36,1.5,0xc8352a,[.1,-.42,0],TX.metal,.015);
  const cols=[0xc8352a,0x2f7fbf,0xf2b84b,0x3a9a5a,0xe8833a,0x8a4ab0,0xf3efe4];for(let i=0;i<9;i++)for(let l=0;l<(i%3===1?3:2);l++)for(const zz of[-.35,.35])hB(g,.8,.42,.66,PK0(cols),[-2.9+i*.82,1.13+l*.44,zz],TX.metal,.012);
  hB(g,1.1,1.8,1.3,0xf3efe4,[-3.85,1.8,0],TX.metal,.015);hB(g,1.5,.3,1.5,0xf3efe4,[-3.85,2.75,0],null,.015);for(let i=0;i<4;i++)hB(g,.2,.18,.02,0x2a3a5a,[-4.25+i*.27,2.35,.66],null,0);hC(g,.16,.2,.8,0x1d1a22,[-4.1,3.25,0],TX.metal,.015);
  g.mark=addMark(g,.6,.2,.76,3);return g;}

// ===== PORT: 1870s harbour, cobbled quay with a stone edge, brick town on the left, the ship moored along the quay
PL.port=G(scene);{const P=PL.port;const K=KIT.set({ground:'cobble',hills:'green',far:'',blades:'cobble',nopeb:1,pieces:[['house',-6.2,-4.6,{wall:0x9a5a44,map:'brick',roof:0x4a4a55}],['house',-8.8,-3.4,{wall:0x7a4a3a,map:'brick',roof:0x3f3f4a,shutter:0xf3efe4}],['house',-5.6,-8.2,{wall:0x3f6f8f,map:'plank',roof:0x4a4a55}],['house',-9.2,-7.4,{wall:0xc0392b,map:'brick',roof:0x3f3f4a}]],scatter:{grass:0,flowers:0,rocks:0,bushes:0}});P.add(K);P.K=K;
  P.sea=LIB.sea(P,60,50,[27,.03,-25.4],LIB.seaTcold);
  hB(P,63,.16,.4,0x8a8478,[27,.02,-.2],TX.rock,.012);hB(P,.4,.16,50,0x8a8478,[-3.2,.02,-25],TX.rock,.012);   // stone quay edge
  for(const bx of[-2.4,5.4])hC(P,.09,.11,.3,0x2a2c33,[bx,.15,-.15],TX.metal,.012,10);
  for(const[x,z]of[[-3.4,1.4],[5.6,1.6]])LIB.lampPost(P,x,z,{});
  P.ship=LIB.galleon(P,1.5,-2.35,{s:1.6,merchant:1,col:0x8a5530,sail:'#f1e8d2',plain:1,flag:'#1f3a5f'});P.ship.mark=addMark(P.ship,-.25,.1,.68,2.2);P.ship.cargo=cargo(P.ship,12);
  P.coff=LIB.galleon(P,1.5,-2.35,{s:1.6,merchant:1,col:0x4a3426,sail:'#8a8070',plain:1,flag:'#3a3a3a'});P.coff.cargo=cargo(P.coff,24);P.coff.leak=leaks(P.coff,[[-.6,.12,.7],[-.15,.1,.7],[.3,.13,.7]]);
  P.steam=LIB.galleon(P,1.5,-2.35,{s:1.6,merchant:1,funnel:1,col:0x8a5530,sail:'#f1e8d2',plain:1,flag:'#1f3a5f'});P.steam.fmark=addMark(P.steam,.55,1.45,.505,.8);P.steam.fmark2=addMark(P.steam,-.25,.1,.68,2.2);
  P.plank=LIB.plank(P,[.2,.12,-.25],[.2,.95,-1.75],{w:.4});
  for(const[x,z,r]of[[-2.6,.5,.2],[-2.2,.9,-.3],[5.6,.4,.5]])LIB.crate(P,x,z,{ry:r});for(const[x,z]of[[-2.9,1.4],[5.2,1.0],[6.0,1.4]])LIB.barrel(P,x,z,{});
  P.foam=foam(P,1.5,-2.35,3.7,1.1);P.spl=splash(P,40,[1.6,.05,-1.4],1.8);
  P.board=LIB.board(P,-1.9,-.05,{ry:.25,w:1.0,h:.55,lines:[['INSURED',96,'#ffd36b']]});P.board.visible=false;
  P.law=LIB.board(P,-.42,-.45,{ry:.1,w:1.05,h:.62,lines:[['1876',96,'#ffd36b'],['LOAD LINE LAW',52,'#ffffff']]});P.law.visible=false;
  P.gold=G(P);for(const[x,z,r]of[[-1.35,.75,.35],[-.75,.95,.28]])LIB.gold(P.gold,x,z,{r,h:.16,n:60});P.gold.visible=false;
  P.coins=G(P);for(let i=0;i<70;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.01,14),new THREE.MeshToonMaterial({color:0xf2b84b,gradientMap:TGR}));m.u=[rnd(),rnd(),rnd()];P.coins.add(m);}P.coins.visible=false;
  P.bunt=G(P);LIB.bunting(P.bunt,[-3.2,2.5,.2],[3.0,2.7,-.4],{sag:.5});P.bunt.visible=false;
  P.boat=LIB.boat(P,.55,-.95,{l:1.3,col:0xf3efe4,stripe:0xc8352a});P.boat.visible=false;}
// ===== PARLIAMENT: sandstone front with columns, steps and a clock tower
PL.parl=G(scene);{const P=PL.parl;const K=KIT.set({ground:'cobble',hills:'green',far:'tree.round',blades:'cobble',nopeb:1,pieces:[],scatter:{grass:0,flowers:0,rocks:0,bushes:4}});P.add(K);P.K=K;
  const st=0xd9c79f;hB(P,10,5.2,1.2,st,[0,2.6,-4.6],TX.plaster,.02);for(let i=0;i<9;i++){hB(P,.42,1.5,.05,0x2a3346,[-4+i,3.6,-3.99],TX.glass,.012);hB(P,.42,1.1,.05,0x2a3346,[-4+i,1.6,-3.99],TX.glass,.012);}
  for(let i=0;i<3;i++)hB(P,5.4-i*.3,.16,1.0-i*.25,0xcfc3a6,[0,.08+i*.16,-3.15-i*.25],TX.rock,.012);
  for(let i=0;i<6;i++)LIB.column(P,-2.25+i*.9,-3.55,{h:3.4,y:.48});
  {const sh=new THREE.Shape();sh.moveTo(-2.8,0);sh.lineTo(2.8,0);sh.lineTo(0,.9);sh.lineTo(-2.8,0);const q=new THREE.ExtrudeGeometry(sh,{depth:.8,bevelEnabled:false});const m=add(P,q,TT(st,TX.plaster),[0,4.05,-4.0]);m.add(new THREE.Mesh(q,OUTM));hB(P,5.8,.25,.9,st,[0,3.95,-3.6],TX.plaster,.015);}
  {const tw=G(P,[4.2,0,-7.5]);hB(tw,1.7,9,1.7,st,[0,4.5,0],TX.plaster,.02);hB(tw,1.9,.3,1.9,0xcfc3a6,[0,9.1,0],null,.015);const cc=add(tw,new THREE.CylinderGeometry(.6,.6,.06,32),TT(0xfaf5e6),[0,7.6,.88]);cc.rotation.x=PI/2;add(tw,new THREE.TorusGeometry(.6,.05,8,32),TT(0xf2b84b),[0,7.6,.9]);
    hB(tw,.04,.45,.03,0x1d1a22,[0,7.75,.93],null,0).rotation.z=.6;hB(tw,.04,.32,.03,0x1d1a22,[.05,7.62,.94],null,0).rotation.z=-1.2;add(tw,new THREE.ConeGeometry(1.0,2.4,4),TT(0x4a5a5a,TX.metal),[0,10.4,0]).rotation.y=PI/4;}
  for(const x of[-3.3,3.3])LIB.lampPost(P,x,-2.2,{});
  P.board=LIB.board(P,2.3,-1.5,{ry:-.25,w:1.05,h:.62,lines:[['1875',96,'#ffd36b'],['LAW DROPPED',58,'#ffffff']]});}
// ===== OPEN SEA: storm (hook) and sunset (today)
PL.sea=G(scene);{const P=PL.sea;P.water=LIB.sea(P,400,300,[0,0,-100]);P.coff=LIB.galleon(P,0,-1,{s:1.6,merchant:1,col:0x4a3426,sail:'#8a8070',plain:1,flag:'#3a3a3a'});P.coff.cargo=cargo(P.coff,24);P.coff.cargo.load(1);
  P.foam=foam(P,0,-1,3.4,1.0,40);P.spl=splash(P,60,[0,.05,-.2],3);P.rain=rain(P,420,[12,7,10],[0,0,-1]);
  P.cs=[cargoShip(P,0,-2,{}),cargoShip(P,-14,-22,{ry:.3}),cargoShip(P,16,-30,{ry:-.4})];
  for(const[x,z,s]of[[-16,-50,6],[20,-60,8]])LIB.rock(P,x,z,{rs:s,n:5,col:0x6f8a5a});}
// ===== PRISON CELL
PL.cel=G(scene);{const P=PL.cel;P.cell=LIB.cell(P);const cl2=new THREE.PointLight(0xffe0b0,4,6,1.2);cl2.position.set(-.5,2.0,.6);P.add(cl2);P.bars=LIB.cellBars(P,1.15);}

const SUNSET=grad([[0,'#3b4a8f'],[.35,'#a86aa0'],[.6,'#f29a6a'],[.8,'#ffd08a'],[1,'#ffe8c2']]);
const STORM=grad([[0,'#232a38'],[.45,'#3e4658'],[.75,'#5d6676'],[1,'#7f8896']]);
function sunset(){scene.background=SUNSET;sun.color.set(0xffa060);sun.intensity=2.6;sun.position.set(-8,2.6,-4);hemi.color.set(0xffc8a0);hemi.groundColor.set(0x8a6a9a);hemi.intensity=.75;rim.color.set(0xff9a60);scene.fog=new THREE.Fog(0xf2b08a,18,70);}
function storm(t){scene.background=STORM;sun.intensity=.9;sun.color.set(0xb8c4d8);hemi.color.set(0x9aa8c0);hemi.groundColor.set(0x3a4050);const fl=t>.85&&t<1.05?1:0;hemi.intensity=.6+fl*1.6;scene.fog=new THREE.Fog(0x4a5262,8,40);}
// ---------- cast
const OUT={
  plim:{coat:'#1f3a5f',shirt:'#ffffff',lapel:1,buttons:'#f2b84b',tie:'#c8352a',flaps:1,hairS:'side',hair:'#5a3a22',beard:'#5a3a22',must:'#5a3a22',glove:'#ffffff',boot:'#2a1a12',stitch:1},
  owner:{coat:'#4a4a52',shirt:'#f4efe4',vest:'#f2b84b',tie:'#2a2a2a',lapel:1,buttons:'#f2b84b',cap:'tophat',capC:'#2a2a30',must:'#d9d4cc',hairS:'short',hair:'#d9d4cc',glove:'#ffffff',boot:'#1a1a1a',flaps:1},
  owner2:{coat:'#5a3a2a',shirt:'#f4efe4',tie:'#c8352a',lapel:1,cap:'tophat',capC:'#3a2a22',hairS:'short',hair:'#3a2a20',must:'#3a2a20',glasses:1,glove:'#ffffff',boot:'#1a1a1a'},
  sailor:{coat:'#f6efe0',stripes:'#1f3a5f',kerchief:'#c8352a',cap:'bandana',capC:'#1f3a5f',shortSleeve:1,stubble:1,glove:'#ffffff',boot:'#5a3a1e'},
  sailor2:{coat:'#2f4f7f',collar:'point',collarC:'#2f4f7f',kerchief:'#f2b84b',cap:'beret',capC:'#1d1a22',hairS:'short',hair:'#a4472b',freckles:1,glove:'#ffffff',boot:'#3a2418'},
  speaker:{coat:'#1d1a22',shirt:'#ffffff',kerchief:'#ffffff',hairS:'messy',hair:'#f4f1ea',must:'#f4f1ea',glasses:1,glove:'#ffffff',boot:'#1a1a1a',browAlways:1},
};
const PM=pup(OUT.plim),OW=pup(OUT.owner),O2=pup(OUT.owner2),SA=pup(OUT.sailor),S2=pup(OUT.sailor2),SP=pup(OUT.speaker);
const W1=pup({...OUTFIT.woman,coat:'#c8352a'}),K1=pup({...OUTFIT.kid,coat:'#1f3a5f'}),S3=pup({...OUT.sailor,stripes:'#c8352a',capC:'#c8352a',hairS:'short',beard:'#3a2a20'});
const CAST=[PM,OW,O2,SA,S2,SP,W1,K1,S3];let PINIT=0;const XC=[];
// ---------- helpers
const SH_Y=.025;function draft(s,d){s.position.y=SH_Y-d*1.6;}   // d = waterline height on the hull (local units): -.125 empty, .03 at the mark, .6 deck awash
function port(t,o={}){place('port');const P=PL.port;P.K.update(t);LIB.wave(t);LIB.seaTcold.offset.set(t*.006,t*.003);
  const sh=o.ship||'ship';for(const k of['ship','coff','steam'])P[k].visible=k===sh;const S=P[sh];S.rotation.z=.012*Math.sin(t*1.1);
  for(const k of['board','law','gold','coins','bunt','boat'])P[k].visible=!!o[k];P.plank.visible=o.plank!==false;P.foam.set(o.foam||0,t);P.spl.set(t,!!o.spl);
  if(P.coff.leak)P.coff.leak.set(t,!!o.leak);return S;}
function parl(t){place('parl');PL.parl.K.update(t);LIB.wave(t);}
function sea(t){place('sea');const P=PL.sea;LIB.wave(t);LIB.seaT.offset.set(t*.05,t*.01);}
const SL=[];const shot=(a,fn)=>SL.push([a,fn]);
const TW=(q,n=0)=>ph(q,n),WE=q=>{const i=words.findIndex(w=>w.s===TW(q));return words[i+q.split(' ').length-1].e;};
// hook: [new start, new end, old start, old end] (old = plimsoll-line's clock)
const HK=[[0,TW('until the'),4.3,6.3],[TW('until the'),TW('His sailors'),0,2.05],[TW('His sailors'),TW('so they'),17.2,20.2],[TW('so they'),TW('And he sent'),20.7,22.4],[TW('And he sent'),TW('On purpose'),8.0,9.55],
 [TW('On purpose'),TW('You see'),9.6,10.75],[TW('You see'),TW('The trick'),2.1,4.25],[TW('The trick'),TW('Sailors called'),10.8,17.15],[TW('Sailors called'),TW('Then Samuel'),0,2.05]];
// after the hook the script is word for word the old one: pair the words from "Then Samuel"
const _ow=OLDW,_i0=_ow.findIndex((w,i)=>w.w==='Then'&&_ow[i+1].w==='Samuel'),_j0=words.findIndex((w,i)=>w.w==='Then'&&words[i+1].w==='Samuel');
const PR=[];for(let k=0;_i0+k<_ow.length&&_j0+k<words.length;k++)PR.push([words[_j0+k].s,_ow[_i0+k].s]);PR.push([FIN,OLDFIN]);
function OLD(t){for(const[a,b,oa,ob]of HK)if(t<b)return oa+(ob-oa)*cl((t-a)/(b-a));if(t<PR[0][0])return PR[0][1];
  for(let i=1;i<PR.length;i++)if(t<PR[i][0]){const[a,oa]=PR[i-1],[b,ob]=PR[i];return oa+(ob-oa)*(t-a)/(b-a);}return OLDFIN;}
function NEW(o){if(o>=22.5){for(let i=1;i<PR.length;i++)if(o<PR[i][1]){const[a,oa]=PR[i-1],[b,ob]=PR[i];return a+(b-a)*(o-oa)/(ob-oa);}return FIN;}
  for(const[a,b,oa,ob]of HK)if(o>=oa&&o<=ob)return a+(b-a)*(o-oa)/(ob-oa);return null;}
const L0=label('SINKING PAID MORE',50,22,104,TW('a sunk ship')+.1,TW('The trick')-.1,'badge');const L1=label('COFFIN SHIPS',50,24,120,TW('coffin ships'),TW('Then Samuel')-.1,'badge');
const L2=label('Would you have boarded?',50,16,92,TW('Would you'),FIN,'#222');

// A (0) hook: storm at sea, an overloaded coffin ship goes down, waves over the deck
shot(0,(t,u)=>{sea(t);storm(t);const P=PL.sea;P.cs.forEach(c=>c.visible=false);P.coff.visible=true;P.water.material.color.set(0x56667a);P.rain.visible=true;P.rain.update(t);
  const s=P.coff;s.position.set(0,lerp(-.75,-1.55,ez(u)),-1);s.rotation.z=.08*Math.sin(t*1.6)+lerp(0,.12,u);s.rotation.x=.04*Math.sin(t*1.2);P.foam.set(1,t);P.spl.set(t,true);
  cam(V6(8.5,.8,10,0,1.0,-1),V6(7.0,.7,8.6,0,.9,-1),ez(u),t,.03,hit(t,.9,.4));});
// B (2.1) the owner on the quay: coin eyes, money in hand
shot(2.1,(t,u)=>{port(t,{gold:1,ship:'coff'});draft(PL.port.coff,.2);PL.port.coff.cargo.load(1);pput(OW,-1.05,.55);prun(OW,t,[[2.1,'hips',{prop:'money',eyes:'coin',smile:1,mouth:.4}],[3.0,'cheer',{prop:'money',eyes:'coin',smile:1,mouth:.9}]]);
  const p=pop(t,2.13,.3);cam(V6(-.7,1.05,2.6-p*.3,-1.05,1.15,0),V6(-.8,1.1,2.25-p*.3,-1.05,1.18,0),ez(u),t,.01,hit(t,2.13));});
// C (4.3) loading the rotten ship until the water comes over the deck; the owner waves it out
shot(4.3,(t,u)=>{const S=port(t,{ship:'coff',foam:cl((t-6.6)/.6),spl:t>6.9&&t<8.6});S.cargo.load(cl((t-4.35)/2.6));draft(S,lerp(-.05,.58,ez(cl((t-4.6)/2.9))));
  pput(OW,.25,.8);prun(OW,t,[[4.3,'point',{eyes:'smug',smirk:1}],[8.29,'wave',{eyes:'smug',smile:1,mouth:.5}]]);
  cam(V6(.7,.9,4.2,.6,.9,-1.6),V6(.9,1.3,4.9,.7,.8,-1.6),ez(u),t,.01,hit(t,6.98,.35));});
// D (9.6) "On purpose." smug close-up with a punch-in
shot(9.6,(t,u)=>{const S=port(t,{ship:'coff',foam:.6});CAPY=86;S.cargo.load(1);draft(S,.5);pput(OW,-.9,.6);prun(OW,t,[[9.6,'hips',{eyes:'smug',smirk:1,mouth:.2}]]);
  const p=pop(t,9.66,.3);cam(V6(-.75,1.2,2.05-p*.35,-.9,1.3,.6),V6(-.75,1.2,1.85-p*.35,-.9,1.3,.6),ez(u),t,.006,hit(t,9.66));});
// E (10.8) insurance: the INSURED board, the rotten hull leaking, then coins pour on "sinks, you get paid"
shot(10.8,(t,u)=>{const S=port(t,{ship:'coff',board:1,leak:t>12.9,gold:t>15.3,coins:t>15.2&&t<17.2});S.cargo.load(1);draft(S,-.05);
  pput(OW,-1.0,.55);prun(OW,t,[[10.8,'present',{eyes:'smug',smile:1,mouth:.5}],[12.85,'point',{eyes:'open',smirk:1}],[15.43,'cheer',{eyes:'coin',smile:1,mouth:.9}]]);
  const P=PL.port;P.gold.scale.set(1,.2+.8*ez(cl((t-15.4)/1.2)),1);P.coins.children.forEach(c=>{const q=fr(c.u[0]+t*1.3);c.position.set(-1.05+(c.u[1]-.5)*.9,2.4*(1-q),.8+(c.u[2]-.5)*.5);c.rotation.set(t*5+c.u[1]*9,0,t*3);});
  const w=ez(cl((t-12.7)/.7)),w2=ez(cl((t-15.0)/.5));
  cam(V6(lerp(-.6,.7,w),lerp(1.2,.6,w),lerp(3.2,1.5,w),lerp(-1.4,.6,w),lerp(1.1,.3,w),lerp(-.1,-1.3,w)),V6(-.85,1.25,3.0,-1.05,1.15,.3),w2,t,.01,hit(t,15.45));});
// F (17.2) sailors look up at the coffin ship; one folds his arms at the gangplank
shot(17.2,(t,u)=>{const S=port(t,{ship:'coff'});S.cargo.load(1);draft(S,.35);pput(SA,.0,.35);prun(SA,t,[[17.2,'scared',{sweat:1}],[19.5,'cross',{eyes:'angry',smile:-.6}]]);pput(S2,-1.15,.7);prun(S2,t,[[17.2,'hips',{eyes:'wide',sweat:1,mouth:.5}]],{ph:2});
  cam(V6(-.3,.45,3.3,.0,1.6,-2),V6(-.45,.6,2.9,-.1,1.35,-1),ez(u),t,.01);});
// G (20.7) jail: push in through the bars, a slam on "jail"
shot(20.7,(t,u)=>{place('cel');pput(SA,-.98,-.82,{y:.26});prun(SA,t,[[20.7,'knees',{sit:1,eyes:'sad',smile:-.6}],[21.4,'knees',{sit:1,eyes:'closed',smile:-.7,tears:1}]]);cam(V6(-.98,1.3,2.9,-.98,1.1,-1),V6(-.98,1.2,1.7,-.98,1.08,-1),ez(u),t,.004,hit(t,21.38));});
// H (22.5) Plimsoll walks onto the quay, thinks, star eyes on "idea"
shot(22.5,(t,u)=>{const S=port(t,{ship:'ship'});S.cargo.load(0);draft(S,-.12);const wk=ez(cl((t-22.5)/1.3));pput(PM,lerp(-2.4,-.6,wk),.45);
  prun(PM,t,wk<1?[[22.5,'hips',{walk:1,dir:1,eyes:'open'}]]:[[23.8,'think',{eyes:'open'}],[24.3,'fist',{eyes:'star',mouth:.9,smile:1}]]);
  const p=pop(t,24.3,.3);cam(V6(-1.6,1.0,3.3,-1.3,1.1,0),V6(-.45,1.1,2.95-p*.25,-.55,1.2,.2),ez(u),t,.008,hit(t,24.32));});
// I (26.7) painting the line on the hull from a rowboat
shot(26.7,(t,u)=>{const S=port(t,{ship:'ship',boat:1,plank:false});S.cargo.load(0);draft(S,-.125);const M=S.mark;M.m0.visible=true;M.m1.visible=false;M.red.material.opacity=0;M.wipe(cl((t-27.0)/1.6));
  pput(PM,.5,-.95,{y:.12});prun(PM,t,[[26.7,'point',{prop:'brush',eyes:'open',mouth:.3,smile:.5}],[28.6,'present',{eyes:'happy',smile:1,mouth:.6}]]);PM.g.position.y=.12+.02*Math.sin(t*2);
  cam(V6(.75,.85,2.4,.75,.6,-1.2),V6(.85,.85,2.1,.8,.58,-1.2),ez(u),t,.006);});
// J (29.3) the test: cargo goes in, the ship sinks to the line, then past it (red flash), then Plimsoll says no
shot(29.3,(t,u)=>{const S=port(t,{ship:'ship',foam:0});const M=S.mark;M.wipe(1);M.m0.visible=true;M.m1.visible=false;S.cargo.load(cl((t-29.35)/2.4));
  draft(S,t<31.5?lerp(-.125,.03,ez(cl((t-29.4)/1.6))):lerp(.03,.13,ez(cl((t-31.5)/.6))));M.red.material.opacity=t>32.0&&t<33.6?.6+.4*Math.sin(t*14):0;
  const w=ez(cl((t-33.5)/.5));pput(PM,.2,.4);prun(PM,t,[[29.3,'hips',{eyes:'open'}],[32.05,'scared',{}],[33.6,'present',{eyes:'angry',mouth:.6,smile:-.2}]]);pput(SA,1.0,.5);prun(SA,t,[[29.3,'hips',{eyes:'open'}],[33.9,'cheer',{eyes:'happy',smile:1,mouth:.8}]],{ph:2});
  PM.g.visible=SA.g.visible=t>33.3;cam(V6(1.2,.7,2.5,1.1,.45,-1.3),V6(.65,1.0,3.6,.55,1.0,-.3),w,t,.006,hit(t,32.07,.3));});
// K (35.15) owners fight him outside Parliament; 1875, the law dropped
shot(35.15,(t,u)=>{parl(t);pput(PM,-.45,.3);prun(PM,t,[[35.15,'hips',{eyes:'open',sweat:1}],[38.8,'facepalm',{}]]);pput(OW,.2,.15);prun(OW,t,[[35.15,'shout',{}],[37.0,'point',{eyes:'smug',smirk:1}]]);pput(O2,.75,-.6);prun(O2,t,[[35.15,'shout',{}],[37.2,'cross',{eyes:'smug'}]],{ph:2});
  const w=ez(cl((t-36.9)/.7));cam(V6(.15,1.0,4.4,.15,1.1,-.3),V6(1.9,1.35,2.9,2.3,1.55,-1.5),w,t,.008,hit(t,38.84,.3));});
// L (40.1) Plimsoll on the steps: "villains!", then whip to the Speaker as he shakes his fist
shot(40.1,(t,u)=>{parl(t);pput(PM,-.5,-.9,{y:.16});prun(PM,t,[[40.1,'point',{eyes:'angry',mouth:.4,smile:-.4}],[42.0,'shout',{}],[43.4,'fist',{eyes:'angry',mouth:.9,smile:-.5}]]);pput(SP,.75,-2.4,{y:.48});prun(SP,t,[[40.1,'hips',{eyes:'open'}],[44.6,'scared',{sweat:1}]],{ph:1});
  const w=ez(cl((t-44.35)/.35));cam(V6(-.3,.6,1.9,-.5,1.35,-.9),V6(.4,1.1,1.6,.6,1.4,-2.4),w,t,.01,hit(t,42.02,.3)+hit(t,43.45)+hit(t,44.62,.3));});
// M (45.5) the country takes his side: crowd cheering under bunting, then the 1876 board and the marked ship
shot(45.5,(t,u)=>{const S=port(t,{ship:'ship',bunt:1,law:t>48.4});S.cargo.load(1);draft(S,-.03);S.mark.wipe(1);S.mark.red.material.opacity=0;PL.port.law.scale.setScalar(Math.max(.001,pop(t,48.4,.3)));
  pput(PM,.45,.55);prun(PM,t,[[45.5,'cheer',{smile:1,mouth:.9,eyes:'happy'}],[47.4,'present',{smile:1,mouth:.6}]]);pput(SA,1.15,-.35);prun(SA,t,[[45.5,'cheer',{smile:1,mouth:.8}]],{ph:1});pput(W1,1.9,-.25);prun(W1,t,[[45.5,'clap',{smile:1,mouth:.7}]],{ph:2});
  pput(K1,-2.1,-.2);prun(K1,t,[[45.5,'cheer',{smile:1,mouth:.9}]],{ph:3});pput(S3,2.3,-.3);prun(S3,t,[[45.5,'wave',{smile:1,mouth:.6}]],{ph:4});
  cam(V6(.6,1.0,3.6,.6,1.1,-.4),V6(.3,2.0,5.0,.3,.8,-1.6),_as(u),t,.008,hit(t,48.45,.25));});
// N (50.7) sneaky owner with a brush, then tilt up the smokestack to the mark painted up there
shot(50.7,(t,u)=>{const S=port(t,{ship:'steam'});draft(S,-.05);S.fmark.wipe(cl((t-52.8)/.7));S.fmark2.visible=false;pput(OW,-.5,.4);prun(OW,t,[[50.7,'sneak',{prop:'brush'}],[51.7,'hips',{prop:'brush',eyes:'smug',smirk:1}]]);
  const w=ez(cl((t-52.5)/1.0));cam(V6(-.4,1.0,2.4,-.5,1.15,.3),V6(2.4,2.3,1.9,2.4,2.45,-1.5),w,t,.008);});
// O (54.9) the law fixes the spot: the full mark with the fresh / tropical / winter ladder; the ship settles lower in fresh water
shot(54.9,(t,u)=>{const S=port(t,{ship:'ship',plank:false});S.cargo.load(1);const M=S.mark;M.wipe(1);M.m0.visible=t<56.6;M.m1.visible=t>=56.6;M.red.material.opacity=0;draft(S,t<58.7?-.03:lerp(-.03,.02,ez(cl((t-58.7)/.8))));
  M.m1.scale.setScalar(t>=56.6?Math.max(.001,pop(t,56.6,.3)):1);cam(V6(1.3,.6,4.6,1.35,.35,-1.3),V6(1.4,.5,3.7,1.4,.32,-1.3),ez(u),t,.004,hit(t,56.65,.2));});
// P (60.1) today, golden sunset: modern cargo ships wearing the mark, camera flies along
shot(60.1,(t,u)=>{sea(t);sunset();const P=PL.sea;P.coff.visible=false;P.foam.set(0,t);P.spl.set(t,false);P.rain.visible=false;P.water.material.color.set(0xffffff);P.cs.forEach(c=>c.visible=true);
  const x=(t-60.1)*.4;P.cs[0].position.set(x,0,-2);cam(V6(x+10,3.0,12,x+.3,1.0,-2),V6(x+7,2.0,10,x+.5,.9,-2),ez(u),t,.012);return 1;});
// Q (63.35) back at the quay at sunset: the stripe of paint whole and centred, Plimsoll proud, the owner beaten
shot(63.35,(t,u)=>{const S=port(t,{ship:'ship',plank:false});sunset();S.cargo.load(1);draft(S,.03);const M=S.mark;M.wipe(1);M.m0.visible=true;M.m1.visible=false;M.red.material.opacity=0;
  pput(PM,.5,.3);prun(PM,t,[[63.35,'present',{smile:1,mouth:.6,eyes:'happy'}]]);pput(OW,1.7,.35);prun(OW,t,[[63.35,'cross',{eyes:'sad',smile:-.6}],[66.2,'facepalm',{}]]);
  cam(V6(1.1,.95,4.9,1.1,.8,-1.0),V6(1.1,1.1,5.9,1.1,.85,-.8),_as(u),t,.008);return 1;});
// R (67.2) the question: the gangplank up to the dark coffin ship, a sailor hesitating at the bottom
shot(67.2,(t,u)=>{const S=port(t,{ship:'coff',foam:.4});sunset();S.cargo.load(1);draft(S,.45);pput(SA,.2,.55);prun(SA,t,[[67.2,'chin',{eyes:'open',sweat:1}]]);
  cam(V6(.9,.8,3.9,.6,1.0,-.9),V6(.8,.85,3.5,.6,1.05,-.9),ez(u),t,.008);return 1;});
HK.slice(1).forEach(h=>XC.push([h[0]-.12,'whoosh']));for(let i=1;i<SL.length;i++)if(SL[i][0]>=22.5){const n=NEW(SL[i][0]);n!=null&&XC.push([n-.12,'whoosh']);}
[[.9,'thud'],[2.13,'ding'],[6.98,'thud'],[9.66,'thud'],[15.45,'ding'],[21.38,'thud'],[24.32,'sparkle'],[28.6,'sparkle'],[32.07,'thud'],[38.84,'thud'],[42.02,'thud'],[43.45,'thud'],[48.45,'ding'],[53.3,'sparkle'],[56.65,'pop'],[66.4,'sparkle']].forEach(([o,n])=>{const v=NEW(o);v!=null&&XC.push([v,n]);});
// 2-3 word caption groups (rulebook: short phrases, not single words)
const CG=[];{let g=[];for(let i=0;i<words.length;i++){const w=words[i],n=words[i+1];g.push(w);const brk=/[.,?!]$/.test(w.w)||g.length>=3||!n||n.s-w.e>.3||(g.map(x=>x.w).join(' ')+' '+n.w).length>15;if(brk){CG.push({s:g[0].s,e:g[g.length-1].e,w:g.map(x=>x.w).join(' ')});g=[];}}}
function caption2(t){let cur=null;for(let i=0;i<CG.length;i++){const w=CG[i],n=CG[i+1],end=n&&n.s-w.e<.3?n.s:w.e+.22;if(t>=w.s-.02&&t<end){cur=w;break;}}
  if(!cur){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=cur.w;capEl.style.top=CAPY+'%';const sc=.74+.08*pop(t,cur.s-.02,.1);capEl.style.transform=`translate(-50%,-50%) scale(${sc})`;}
const PV=QS.get('pv');
function update(t){
  if(!PINIT){both(CAST.map(p=>p.g));PINIT=1;}
  CAST.forEach(p=>p.g.visible=false);env('day');rim.color.set(0xffc98a);BLUR=1.2;CAPY=70;
  if(PV){place(PV);const P=PL[PV];P.K&&P.K.update(t);LIB.wave(t);camera.fov=50;camera.updateProjectionMatrix();
    const c=[[0,1.0,4.2,0,1.0,-1],[.4,.9,3.2,-.4,1.0,-.5],[2.2,2.2,6.5,0,.6,-3]][Math.floor(t)%3];cam(c,c,0,t,0);capEl.style.display='none';labels(t);return;}
  const T0=t,to=OLD(t);{const t=to;var sh=SL.filter(x=>t>=x[0]).pop()||SL[0],nx=SL[SL.indexOf(sh)+1],b=nx?nx[0]:OLDFIN,u=cl((t-sh[0])/(b-sh[0]));camera.fov=46;CAPY=70;var keep=sh[1](t,u,sh[0],b);}t=T0;camera.updateMatrixWorld();CAST.forEach(p=>{if(p.g.visible)p.g.rotation.y=Math.atan2(camera.position.x-p.g.position.x,camera.position.z-p.g.position.z);});if(!keep){camera.fov=46;}camera.updateProjectionMatrix();
  caption2(t);labels(t);
}
