// ===== PROPYARD: showroom for the star-props library (props.js). Bright sunny lawn, every prop laid out in a gentle arc, boats in a pond.
// Only for checking props; not part of the main reel. One low close cam per prop (named after it) + a high wide.
defSet('propyard',{title:'Prop Yard',desc:'Sunny lawn showroom with every star prop in a gentle arc and the boats on a pond.',
 mood:{sun:0xfff2d8,si:2.9,sd:[-.45,.7,.55],h:1.55,hc:0xcfe6ff,hg:0x8f9a5a,fog:0xcfe6f6,fn:160,ff:800,tint:[1.02,1,.97],ink:.85},
 sky:{top:0x2f7fe0,mid:0x8cc6f5,hor:0xeaf6fb,sun:[-.45,.7,.55],glow:.6,cl:{cover:.32,cover2:.25,scale:1.1},ranges:[{c:0x8fb0c8,h:40,r:640,rough:.7},{c:0x86a878,h:24,r:560,rough:.9}]}},(S,P)=>{
 const LIST=[['bicycle','bicycle',{},1],['penny','bicycle',{penny:1},1],['vintagecar','vintagecar',{},1],['truck','truck',{},1],['bus','bus',{},1],['tram','tram',{},1,1],['steamloco','steamloco',{},1,1],['coach','coach',{count:2},1,1],
  ['horsecart','horsecart',{},1],['tractor','tractor',{},1],['biplane','biplane',{},1],['balloon','balloon',{},0],['rocket','rocket',{pad:1},0],['airship','airship',{},0],['crane','crane',{},1,1],['windmill','windmill',{},0],
  ['rowboat','rowboat',{},0,0,1],['submarine','submarine',{},0,0,1],['steamboat','steamboat',{},0,0,1],['sailship','sailship',{},0,0,1]];
 const WL=-.35,GAP=6,arcZ=x=>-x*x/1400,items=[],v3=new THREE.Vector3();let x=-120;
 for(const[nm,pn,o,mv,rail,boat]of LIST){const g=prop(pn,o);P.add(g);const bb=new THREE.Box3().setFromObject(g),sz=bb.getSize(new THREE.Vector3());const w=Math.max(sz.x,2.4);
  if(boat&&!items.some(i=>i.boat))x+=10;const cx=x+w/2-(bb.min.x+bb.max.x)/2,front=arcZ(x+w/2)+6;g.position.set(cx,boat?WL:rail?.14:0,front-bb.max.z);x+=w+GAP;items.push({nm,g,mv,rail,boat,pn});}
 const pond=items.filter(i=>i.boat),PX0=pond[0].g.position.x-12,PX1=x+4;
 // ground with a pond basin for the boats
 const inPond=(x,z)=>{const dx=Math.max(PX0-x,x-PX1,0),dz=Math.max(-95-z,z-arcZ(x)-14,0);return Math.hypot(dx,dz);};
 const hgt=(x,z)=>{const d=inPond(x,z);return d<=0?-3.2:d<6?-3.2+3.2*ez(d/6):.04*nz(x*3,z*3,2)+ez(cl((-z-120)/200))*(10+6*nz(x*.5,z*.5,.8));};
 terra(P,{w:700,d:420,cx:-10,cz:-80,sx:260,sz:160,h:hgt,col:(x,z,y,s)=>y<-.3?0xb8a878:s>.3?0x8aa24e:nz(x*.6,z*.6,1)>.3?0x8cc44a:0x7ab83e,tex:TX.grass,rep:160});
 water(P,PX1-PX0+16,130,[(PX0+PX1)/2,WL,-38],{deep:0x1f6f9a,shal:0x58b8d0});
 const occ=[];for(const i of items){i.g.updateMatrixWorld(true);i.bb=new THREE.Box3().setFromObject(i.g);occ.push(i.bb);}
 grass(P,14000,[-170,210,-110,40],(x,z)=>hgt(x,z),(x,z)=>[0x7fb83a,0x93c94a,0x6aa534,0xa8d455][Math.abs(Math.floor(x*7+z*3))%4],{skip:(x,z)=>inPond(x,z)<7||occ.some(b=>x>b.min.x-.6&&x<b.max.x+.6&&z>b.min.z-.6&&z<b.max.z+.6)});
 const TL=[];for(let i=0;i<70;i++){const tx=R(-200,240),tz=R(-150,-95);if(inPond(tx,tz)<8)continue;TL.push([tx,hgt(tx,tz)-.1,tz,R(1.2,2.2),R(0,6),[0x6fae3a,0x86c24a,0x5f9c36,0x9ccc55][i%4]]);}
 for(let i=0;i<14;i++){const tx=R(-175,-140)*(i%2?1:-1)+(i%2?0:60),tz=R(-80,10);if(Math.abs(tx)<150&&tx>-140)continue;TL.push([tx,hgt(tx,tz),tz,R(1,1.8),R(0,6),0x86c24a]);}trees(P,TL);
 // short rails under rail vehicles
 {const b=new Bld(),st=GL(0xb9bec6,.25,.7),sl=LM(0x6a4a32,{map:TX.wood});for(const i of items.filter(q=>q.rail)){const bb=i.bb,cx=i.g.position.x,z0=bb.min.z-3,z1=bb.max.z+3,gs=i.pn==='crane'?[-3,3]:[-.75,.75];
   if(i.pn!=='crane')for(const s of gs)b.box(.09,.14,z1-z0,st,[cx+s,.07,(z0+z1)/2]);for(let z=z0;z<z1;z+=.8)b.box(i.pn==='crane'?7:2.4,.06,.24,sl,[cx,.03,z]);}b.done(P,INK1);}
 // cameras: one low close 3/4-front cam per prop + a high wide
 const cams={};for(const i of items){const bb=i.bb,c=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3()),D=Math.max(sz.x*1.25,sz.z*1.05,sz.y*1.1)+3.6,ly=i.boat?Math.max(.8,sz.y*.3+WL):Math.min(sz.y*.38,8),cy=i.boat?WL+Math.max(.9,Math.min(sz.y*.15,3)):Math.max(.55,Math.min(sz.y*.22,2.4));
  const p0=[c.x+D*.55,cy,bb.max.z+D*.55],p1=[c.x+D*.42,cy+.12,bb.max.z+D*.48],l0=[c.x,ly,c.z+sz.z*.12],l1=[c.x-sz.x*.04,ly+.1,c.z+sz.z*.05];cams[i.nm]=[p0,p1,l0,l1,46,16];}
 const xc=(items[0].bb.min.x+items[items.length-1].bb.max.x)/2;cams.wide=[[xc-30,60,90],[xc+30,58,86],[xc-10,4,-20],[xc+10,4,-22],52,8];
 S.cams=cams;S.orbit={c:[xc,4,-15],r:150,h:50};S.spots={};for(const i of items){const bb=i.bb;S.spots[i.nm]=[bb.max.x+1.2,0,(bb.min.z+bb.max.z)/2];}

 S.props=Object.fromEntries(items.map(i=>[i.nm,i.g]));
 S.tick=t=>{for(const i of items){i.g.tick(t);if(i.mv)i.g.go(1.2*Math.sin(t*.35));}};
});
