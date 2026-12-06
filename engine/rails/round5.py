exec(open('rails/fix2.py').read())
# --- hook: open on the builder hammering, punch into the gap, pull back
i=s.index("if(t<S.sloppy){ // 1+2.");j=s.index('{',i)+1;k=s.index("\n  }else if(t<S.perfect)",j)
s=s[:j]+"""
    const u1=E(.75,1.45),u2=E(2.45,3.15),hits=[.22,.6],sw=Math.max(...hits.map(h=>Math.exp(-Math.pow((t-h)/.09,2))));
    put(hero,XA-.55,0,-1.35,.2);hammer.visible=true;expr(hero,t<S.purpose?'focus':'happy');
    pose(hero,t<S.purpose?{...CROUCH,aR:[.2,1.75-.95*sw,.35],aL:[.3,.5,.9],lean:.15+.2*sw,hx:.1}:{...CROUCH,aR:[.5,2.3,.2,0],aL:[1.5,.3,0,1.9],lean:.1,hy:-.1,hz:.1,y:-.3+.03*Math.abs(Math.sin(t*9))});
    if(t<1){const h=hits.filter(h=>t>=h).pop();if(h!==undefined&&t-h<.3)spray(t,h,XA-.3,.5,-.5,.7);}
    const A=[XA+.25,1.15,3.9,XA-.1,.85,-.2],B=[XA-.38,.62,1.8,XA+.05,.43,.5],C=[XA+.3,1.25,4.9,XA-.2,.95,-.3];
    cam6(A.map((v,i)=>lerp(lerp(v,B[i],u1),C[i],u2)),t,.012,hits.reduce((a,h)=>a+hit(t,h,.18),0)*.6);MB=14*bump(t,.75,1.45)+12*bump(t,2.45,3.15);BLUR=1.8;CAPY=80;"""+s[k:]
R("if(!c){capEl.style.display='none';return;}","if(!c&&t<words[0].s)c=CH[0];if(!c&&t>words[words.length-1].e)c=CH[CH.length-1];if(!c){capEl.style.display='none';return;}")
# --- sloppy shot
R("put(hero,XA-1.05,0,-1.3,.45);expr(hero,'happy');pose(hero,{...CROUCH,aR:[.5,2.3,.2,0],aL:[.3,.5,.9],hy:.5});hammer.visible=true;","put(hero,XA-.8,0,-1.35,.3);expr(hero,'happy');pose(hero,{...CROUCH,aR:[.5,2.3,.2,0],aL:[.3,.5,.9],hy:.2});hammer.visible=true;")
R("put(rival,XA+1.75-en*.75,0,-1.2,-.55);","put(rival,XA+1.75-en*.9,0,-1.2,-.55);")
R("cam6(path([[XA+.35,1.2,4.6-.7,XA-.45,.85,-.3],[XA+.1,1.35,5.3,XA-.05,1.05,-.6]],E(S.sloppy,S.sloppy+.6)),t,.02,hit(t,T.ha,.3)*.5);CAPY=72;","cam6(path([[XA+.3,1.25,4.9,XA-.2,.95,-.3],[XA+.1,1.35,5.6,XA+.02,1.05,-.6]],E(S.sloppy,S.sloppy+.6)),t,.02,hit(t,T.ha,.3)*.5);CAPY=80;")
# --- perfect: rival sweeps his arm over the track first, then the camera flies
R("const u=E(S.perfect+.1,S.picture-.2);const x=lerp(XA+.4,XB-2.2,u);MB=16*bump(t,S.perfect+.15,S.picture-.5);\n    put(rival,XB-1.4,0,-1.25,.3);expr(rival,'happy');pose(rival,{aR:[1.45,.2,0],aL:[.3,0,0],y:idle(t)});",
  "const u=E(S.perfect+.75,S.picture-.2);MB=16*bump(t,S.perfect+.8,S.picture-.5);\n    if(u<.35){put(rival,XA+.85,0,-1.2,-.3);expr(rival,'happy');pose(rival,{aR:[1.5,.4-.9*E(S.perfect,S.perfect+.7),0],aL:[.4,0,0],y:idle(t)});put(hero,XA-.8,0,-1.35,.3);expr(hero,'neutral');pose(hero,{...CROUCH,aR:[.5,2.3,.2,0],aL:[.3,.5,.9],hy:.2});hammer.visible=true;}else{put(rival,XB-1.4,0,-1.25,.3);expr(rival,'happy');pose(rival,{aR:[1.45,.2,0],aL:[.3,0,0],y:idle(t)});}")
R("[XA+.1,1.35,5.3,XA-.05,1.05,-.6],[-2,.9,2.8,0,.5,.3]","[XA+.1,1.35,5.6,XA+.02,1.05,-.6],[-2,.9,2.8,0,.5,.3]")
# --- picture: keep the rival inside the frame
R("cam6(path([[XB-2.6,1.2,4.0,XB-.8,1.0,-.4],[XB-.6,1.1,3.9,XB+.6,.85,-.3]],E(S.picture,S.picture+.9)),t,.02,hit(t,T.butt,.3));CAPY=72;","cam6(path([[XB-2.6,1.2,4.0,XB-.8,1.0,-.4],[XB+.3,1.2,4.9,XB+1.0,.95,-.3]],E(S.picture,S.picture+.7)),t,.02,hit(t,T.butt,.3));CAPY=80;")
R("[[XB-.6,1.1,3.9,XB+.6,.85,-.3],[XB+.5,1.0,3.3,XB+.4,.8,0]]","[[XB+.3,1.2,4.9,XB+1.0,.95,-.3],[XB+.5,1.0,3.3,XB+.4,.8,0]]")
# --- thermometer: visible only for its shots, climbs from winter cold to 30, shorter post; pointer ends just past 1 inch
R("THA.visible=t<S.feet;","THA.visible=t>=S.summer&&t<S.railhot+.6;")
R("cyl(THA,.07,2.2,M(0x6b4a30,{map:woodT}),[0,1.1,0]);","cyl(THA,.07,1.5,M(0x6b4a30,{map:woodT}),[0,.75,0]);")
R("THA.col.scale.y=.42+.58*k(t,S.air,S.air+1.2);THA.num.set(Math.round(lerp(18,30,k(t,S.air,S.air+1.2)))+'°C');","{const th=k(t,S.summer+.2,S.air+1.2);THA.col.scale.y=.2+.8*th;THA.num.set(Math.round(lerp(2,30,th))+'°C');}")
R("RUL.ptr.position.x=-.35+.47*k(t,T.inch-.3,T.inch+.5);","RUL.ptr.position.x=-.35+.76*k(t,T.inch-.3,T.inch+.5);")
R("const win=k(t,S.winter-.1,S.winter+.25)*(1-k(t,S.summer,S.summer+1.1));","const win=k(t,S.winter-.1,S.winter+.25)*(1-k(t,S.summer-.1,S.summer+.5));frost.style.opacity=.3*win;")
R("{map:snowT,transparent:true,opacity:0}),[XB+3,.035,-8]);","{map:snowT,transparent:true,opacity:0}),[XB+3,.2,-8]);")
R("const sunDisk=","const frost=document.createElement('div');frost.style.cssText='position:absolute;inset:0;background:linear-gradient(#dfeeff,#ffffff);mix-blend-mode:screen;opacity:0;pointer-events:none';document.getElementById('stage').insertBefore(frost,document.getElementById('ui'));\nconst sunDisk=")
R("for(let i=0;i<110;i++){const d=glow(snow,0xffffff,.09+rnd()*.08,","for(let i=0;i<170;i++){const d=glow(snow,0xffffff,.12+rnd()*.12,")
# --- summer: no rival under the caption
R("    put(rival,XB+4.3,0,-1.2,-.3);expr(rival,u>.5?'wow':'happy');pose(rival,{aR:[.4,1.6,.2,.9],aL:[.3,0,0],hx:-.35,y:idle(t)});if(u>.5)sweatOn(rival,t);CAPY=76;","CAPY=78;")
# --- rail dial framing
R("[XB+.95,1.2,4.7,XB+.95,1.0,0]],u)","[XB+1.15,1.2,5.1,XB+1.15,1.0,0]],u)")
# --- 1,800 ft sign away from the pole; drop the pole at x=12
R("P18=mkPost(XB+19.5,'1,800 FT');","P18=mkPost(XB+18,'1,800 FT');")
R("[XB+16.5,1.5,4.2,XB+18.5,1.3,-.8],[XB+19.3,1.55,4.5,XB+19.6,1.35,-1.2]]","[XB+15.5,1.5,4.2,XB+17,1.3,-.8],[XB+17.8,1.55,4.5,XB+18.1,1.35,-1.2]]")
R("for(let x=-44;x<=44;x+=8){const p=G(poles,[x,0,-3.4]);","for(let x=-44;x<=44;x+=8){if(x===12)continue;const p=G(poles,[x,0,-3.4]);")
# --- gaps stay visible for the clickety-clack; hero's rail is warm too
R("setGap(lerp(GAP0,.02,k(t,T.slides-.1,T.slides+.8))*(t<S.fine?1:1)*(t>S.fine&&t<S.twist?.25:1)+(t>S.twist?0:0));if(t>=S.twist)setGap(GAP0);","setGap(t<S.fine?lerp(GAP0,.025,k(t,T.slides-.1,T.slides+.8)):t<S.twist?.085:GAP0);")
R("mA.emissiveIntensity=.0;","mA.emissiveIntensity=.07*heat*(1-k(t,S.twist,S.twist+.1));")
# --- shove: no dust over the rail
R("if(bu>0){puff(t,T.sideways,XK-1.5,.4,RZ+.5,1);mark(markE,rival,t,T.sideways);}","if(bu>0){mark(markE,rival,t,T.sideways);}")
# --- derail: the train and the kink in one shot, seen from beyond the kink
i=s.index("}else if(t<S.fine){");j=s.index('{',i)+1;k=s.index("\n  }else if(t<S.click)",j)
s=s[:j]+"""
    const u=U(S.derail,S.fine),x=lerp(XB-8,XK-5.2,1-Math.pow(1-cl(u/.6),2)),h=cl((t-T.hop)/.5),tip=ez(h);
    train(x,t,{v:4*(1-u),hop:.3*Math.sin(Math.min(1,h*1.4)*PI)+.14*tip,roll:-.42*tip,yaw:-.22*tip,smoke:1-.5*tip});
    if(u>.15&&h<1)spray(t,S.derail,x+1.3,.5,RZ*.9,1.2,-1);if(h>0)puff(t,T.hop,x+1.9,.4,RZ+.7,.9);
    cam6(path([[XK+.6,2.9,4.6,XK-3.6,.9,0],[XK+.2,2.6,4.2,XK-3.9,1.0,0]],u),t,.02,hit(t,T.hop,.4)*1.5+.012*u);CAPY=82;"""+s[k:]
# --- fine + click captions clear of the gap
R("heatG.scale.set(8,1,1);heatG.material.opacity=.12;CAPY=72;","heatG.scale.set(8,1,1);heatG.material.opacity=.08;CAPY=80;")
# --- wheel macro: the gap visible ahead of the wheel
R("cam6(path([[XA+.9,.72,2.0,XA,.55,.5],[XA+.6,.68,1.8,XA,.52,.5]],u),t,.008,.012*near);","cam6(path([[XA+1.0,.8,2.3,XA+.1,.5,.5],[XA+.75,.74,2.1,XA+.1,.5,.5]],u),t,.008,.012*near);")
# --- twist: gentler dolly zoom
R("const d=lerp(5.4,2.9,u);camera.fov=2*Math.atan(1.02/d)*180/PI;cam6([XA-.4,1.6,.6+d,XA-.4,1.6,.6],t,.01);","const d=lerp(6.4,4.2,u);camera.fov=2*Math.atan(1.5/d)*180/PI;cam6([XA-.4,1.45,.6+d,XA-.4,1.4,.6],t,.01);")
# --- modern: TODAY card, crew only, calmer face
i=s.index("}else if(t<S.trick){");j=s.index('{',i)+1;k=s.index("\n  }else if(t<S.britain)",j)
s=s[:j]+"""
    MB=45*whip(t,S.modern,.24);const u=E(S.modern,S.nogap2),w=t<S.nogap2;
    put(crew,XW-.3,0,-.15,.25);expr(crew,w?'neutral':'joy');torch.visible=w;pose(crew,w?{...CROUCH,aR:[.2,.75,.25],aL:[.3,.5,.9],lean:.2,hx:-.12}:{...CROUCH,aR:[.3,.4,.8],aL:[1.5,.3,0,1.9],lean:.1,y:-.3+.03*Math.abs(Math.sin(t*9))});
    if(w){const f=.6+.4*Math.sin(t*47)*Math.sin(t*31);flash.visible=true;flash.position.set(XW,.52,RZ+.12);flash.scale.setScalar(1.0+.8*f);flash.material.opacity=.9;spray(t,S.modern,XW,.5,RZ,.9);weld.m.emissiveIntensity=2;}else{weld.m.emissiveIntensity=2*(1-E(S.nogap2,S.trick));}
    const c=path([[XW+1.6,1.3,4.8,XW+.1,1.0,-.2],[XW+.5,1.2,4.3,XW-.15,.95,0],[XW+.25,1.05,3.3,XW-.1,.85,.1]],w?u*.5:.5+.5*pop(t,S.nogap2,.35));cam6(c,t,.015);BLUR=1.8;CAPY=80;"""+s[k:]
R("label('✔',76,40,200,T.slides+.5,S.without-.05,'gbadge');\n","label('TODAY',50,17,130,S.modern+.15,S.nogap2-.05,'gbadge');\n")
R("label('+1 INCH',50,25,120,T.inch,S.withg-.05,'badge');\nlabel('EVERY 10°F',50,33.5,84,ph('every ten')-.05,S.withg-.05);","label('+1 INCH PER 10°F',50,24,100,T.inch,S.withg-.05,'badge');")
# --- map: green land, Britain in yellow with its name, red pin
R("if(uk)dr(uk.r,'#e5484d');});","if(uk)dr(uk.r,'#ffd91a');x.font='110px Anton';x.fillStyle='#fff';x.strokeStyle='#1c2a1c';x.lineWidth=18;x.lineJoin='round';x.textAlign='center';x.strokeText('BRITAIN',760,360);x.fillText('BRITAIN',760,360);});")
R("sph(MAP.pin,.3,BM(0xffd91a,{unlit:1}),[0,.9,0]);const cn=add(MAP.pin,new THREE.ConeGeometry(.16,.7,14),BM(0xffd91a,{unlit:1}),[0,.4,0]);","sph(MAP.pin,.3,BM(0xe5484d,{unlit:1}),[0,.9,0]);const cn=add(MAP.pin,new THREE.ConeGeometry(.16,.7,14),BM(0xe5484d,{unlit:1}),[0,.4,0]);")
# --- tensor framing + caption
R("[XT-.3,1.4,3.9,XT-.45,1.25,.2]]","[XT-.4,1.4,4.5,XT-.45,1.2,.2]]")
R("cam6(path([[XT+1.6,1.6,5.6,XT+.3,1.05,0],","cam6(path([[XT+1.6,1.6,5.6,XT+.3,1.05,0],") 
R("t<S.setfor?u*.5:.5+.5*E(S.setfor,T.k27)),t,.015);BLUR=1.8;CAPY=76;","t<S.setfor?u*.5:.5+.5*E(S.setfor,T.k27)),t,.015);BLUR=1.8;CAPY=84;")
# --- paint: rival walks in only for "it sounds crazy"
R("put(rival,-19.9,0,-1.45,-.25);","put(rival,-19.9+2.2*(1-E(S.crazy-.35,S.crazy+.15)),0,-1.45,-.25);")
# --- ending
R("pose(rival,{...CROUCH,aR:[.3,1.1,.5],aL:[.4,.3,.9],lean:.3,hy:.25,hx:.3,hz:.06*Math.sin(t*3)});\n    put(hero,XA-.42","pose(rival,{...CROUCH,aR:[.3,1.1,.5],aL:[.4,.3,.9],lean:.2,hy:.3,hx:0,hz:.06*Math.sin(t*3)});\n    put(hero,XA-.42")
R("b=[XA+.2,1.02,3.35,XA+.12,.92,0];","b=[XA+.3,1.05,3.7,XA+.24,.95,0];")
R("sun.color.set(0xffa860);sun.intensity=3.6;hemi.intensity=.6;","sun.color.set(0xffb070);sun.intensity=3.8;hemi.intensity=.85;")
open(p,'w').write(s)
