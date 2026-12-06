both(people.map(p=>p.g),TRAIN,TR,puffs,dpuff,THA,THR,P0,P18,RUL,TEN,signal,sweat,MAP,bedSnow);
only(dust,snow,flash,heatG,arrows,markQ,markE,sparks,stress);
window.renderAt=t=>{update(t);draw();};
window.CUES=[...L.map(o=>[+o.a.toFixed(2),'pop']),
  ...[S.perfect+.25,S.feet+.4,S.withg,S.without,S.fine,S.twist,S.modern,S.trick,S.britain,S.pre,S.paint,S.never].map(v=>[+(v-.06).toFixed(2),'whoosh']),
  ...[.22,.6,T.butt,T.sideways,T.hop,...CK.slice(0,6)].map(v=>[+v.toFixed(2),'thud']),
  ...[T.slides+.6,T.k27+.3,T.works].map(v=>[+v.toFixed(2),'ding']),...[S.nogap+.1,S.smart+.15].map(v=>[+v.toFixed(2),'sparkle'])].sort((a,b)=>a[0]-b[0]);
window.S=S;window.T=T;window.ready=true;
