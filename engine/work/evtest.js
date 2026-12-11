// event shot demo on the bakery set: every event shot for 3.5 s.
// build: python3 tools/buildS.py work/lib.js work/puppet.js work/shots.js work/events.js work/evtest.js
const people=[],pets=[];const dust=G(scene);const FG=G(scene);const FS=LIB.scene_bakery(FG);
const PA=pup(OUTFIT.baker),PB=pup(OUTFIT.pastry);let PINIT=0;
const EVL=[
  ['machine',{}],
  ['fire',{ignite:true}],
  ['crowd',{mode:'line'}],
  ['crowd',{mode:'cheer'}],
  ['counter',{from:0,to:1250000,fmt:n=>'$'+Math.round(n).toLocaleString('en-US'),label:'JACKPOT'}],
  ['map',{state:'oklahoma'}],
  ['map',{state:'oklahoma',from:[-118.24,34.05],label:'OKLAHOMA CITY'}],
  ['time',{mode:'calendar',from:'MAR',to:'NOV',year:2026,clock:true}],
  ['time',{mode:'daynight',clock:true}],
  ['break',{what:'basket'}],
  ['break',{what:'vase',B:null}],
  ['money',{}],
];
const LIST=EVL.map(([n,o],i)=>[i*3.5,i*3.5+3.5,n,{t:null,...o}]);   // t:null = each event's own default spot (the base t below is the cake, for library shots)
function update(t){
  if(!PINIT){both([PA.g,PB.g]);PINIT=1;}
  env('day');FS.update(t);camera.fov=FS.fov;camera.updateProjectionMatrix();BLUR=1.4;CAPY=72;
  SHOTS(t,LIST,{A:PA,B:PB,cast:[PA,PB],t:[0,1.6,-6.6]});
  capEl.style.display='none';labels(t);
}
const XC=[];
