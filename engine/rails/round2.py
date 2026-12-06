exec(open('rails/fix2.py').read())
R("for(let x=-42;x<=42;x+=7){const p=G(poles,[x+2,0,-2.4]);","for(let x=-44;x<=44;x+=8){const p=G(poles,[x,0,-3.4]);")
R("for(let x=-40;x<=44;x+=.5){const u=((x+40)%7)/7;pts.push(new THREE.Vector3(x,3.42-.35*Math.sin(u*PI),-2.4+s));}","for(let x=-44;x<=44;x+=.5){const u=((x+44)%8)/8;pts.push(new THREE.Vector3(x,3.42-.35*Math.sin(u*PI),-3.4+s));}")
R("const THA=G(scene,[XB+3.3,0,-1.55]);","const THA=G(scene,[XB+2.6,0,-1.55]);")
R("emissive:0xff3a00,emissiveIntensity:0});\nconst BRASS","emissive:0xff2200,emissiveIntensity:0});\nconst BRASS")
R("mB.emissiveIntensity=.55*heat*","mB.emissiveIntensity=.34*heat*")
R("{map:snowT,transparent:true,opacity:0}),[XB+3,.3,-8]);","{map:snowT,transparent:true,opacity:0}),[XB+3,.035,-8]);")
R("function puff(t,t0,x,y,z,sp=1){const a=cl((t-t0)/.7);","function puff(t,t0,x,y,z,sp=1){const a=cl((t-t0)/.55);")
R("p.scale.setScalar(Math.max(.001,(.5+a)*(1-a*a)));","p.scale.setScalar(Math.max(.001,(.3+.6*a)*(1-a*a)*Math.min(1,sp)));")
R("signal.arm.rotation.z=-.7;TEN.visible=t>S.trick;","signal.arm.rotation.z=-.7;TEN.visible=t>S.trick;THA.visible=t<S.feet;THR.visible=t>=S.air&&t<S.feet;P0.visible=P18.visible=RUL.visible=t>S.railhot&&t<S.without;")
R("put(hero,XA-1.05,0,-1.3,.45);hammer.visible=true;const sw","put(hero,XA-1.05,0,-1.3,.45);hammer.visible=t>2.0;const sw")
R("label('27°C',50,26,150,T.k27,S.paint-.05,'gbadge');\n","")
block("t<S.winter){ // 6.","""
    put(rival,XB+.95,0,-1.25,-.35);expr(rival,'joy');pose(rival,{...CROUCH,aR:[.3,.5,.8],aL:[1.5,.3,0,1.9],lean:.1,hy:.25,y:-.3+.03*Math.abs(Math.sin(t*9))});
    const v=pop(t,S.nogap,.3);cam6(path([[XB-.6,1.1,3.9,XB+.6,.85,-.3],[XB+.5,1.0,3.3,XB+.4,.8,0]],v),t,.015);sparks.visible=true;sparks.children.forEach((s,i)=>{const a=i/26*6.28+t;s.position.set(XB+Math.cos(a)*(.25+.1*s.u[0]),.5+Math.sin(a*2)*.12+.1,RZ+.1);s.scale.setScalar(i<8?.9+.6*Math.sin(t*9+i):.001);});BLUR=2;CAPY=76;""")
block("t<S.summer){ // 7.","""
    const u=U(S.winter,S.summer),x=lerp(XB-9,XB+7.5,u);train(x,t,{v:5});
    cam6(path([[XB+5.2,1.5,5.2,XB-2,1.5,0],[XB+6.2,1.7,5.6,XB+1.5,1.5,0],[XB+7.2,1.9,6,XB+4.5,1.5,0]],u),t,.02);MB=4;CAPY=78;""")
block("t<S.grows){ // 8.","""
    const u=E(S.summer,S.grows-.2);const c=path([[XB+7.2,1.9,6,XB+4.5,1.5,0],[XB+5,2.4,7,XB+3.4,3.2,-6],[XB+3.6,2.2,6.8,XB+2.6,4.2,-8]],u);cam6(c,t,.02);
    sunDisk.visible=sunCore.visible=true;sunDisk.position.set(XB+3.6,8.6,-24);sunCore.position.set(XB+3.6,8.6,-23.9);sunDisk.scale.setScalar(lerp(6,20,u)+.5*Math.sin(t*5));sunCore.scale.setScalar(lerp(2,8,u));
    put(rival,XB+4.3,0,-1.2,-.3);expr(rival,u>.5?'wow':'happy');pose(rival,{aR:[.4,1.6,.2,.9],aL:[.3,0,0],hx:-.35,y:idle(t)});if(u>.5)sweatOn(rival,t);CAPY=76;""")
block("t<S.air){ // 9.","""
    const u=U(S.grows,S.air);cam6(path([[XB+4.6,.95,3.0,XB+4.4,.5,.4],[XB+4.5,.85,2.6,XB+4.4,.48,.4]],u),t,.012);
    heatG.visible=true;heatG.position.set(XB+4.4,.45,RZ+.1);heatG.scale.set(3.2,.7,1);heatG.material.opacity=.22*heat;
    const g=E(S.grows+.35,S.air-.2);arrow(0,XB+4.72+.14*g,.78,RZ+.1,1,.75);arrow(1,XB+4.08-.14*g,.78,RZ+.1,-1,.75);BLUR=2.2;CAPY=72;""")
block("t<S.feet){ // 10+11.","""
    const u=E(S.railhot-.15,S.railhot+.5);cam6(path([[XB+2.3,2.75,4.3,XB+2.55,2.75,-1.5],[XB+1.9,2.0,4.4,XB+1.8,1.6,-.6],[XB+.95,1.2,4.7,XB+.95,1.0,0]],u),t,.015,hit(t,T.twenty+.45,.3));
    const tc=T.twenty+.45;put(rival,XB+.4,0,-.95,.3);expr(rival,t>tc?'wow':'focus');
    pose(rival,{...CROUCH,aR:t>tc?[1.6+.6*Math.sin(t*26),.3,.3]:[.3,1.0+.5*E(tc-.5,tc),.6],aL:[.3,.3,.6],lean:.3,y:-.3+(t>tc?.25*Math.abs(Math.sin((t-tc)*9))*Math.exp(-(t-tc)*1.2):0)});
    if(t>tc){sweatOn(rival,t);mark(markE,rival,t,tc);}heatG.visible=true;heatG.position.set(XB+.6,.45,RZ+.1);heatG.scale.set(4,.7,1);heatG.material.opacity=.2;CAPY=t<S.railhot?72:78;""")
block("t<S.withg){ // 12+13.","""
    const u1=E(S.feet+.05,ph('feet of rail')+.1),u2=E(S.inch-.2,S.inch+.3);MB=18*bump(t,S.feet+.1,ph('feet of rail')+.05)+14*bump(t,S.inch-.2,S.inch+.3);
    const a=path([[XB+6.4,1.5,4.4,XB+7,1.45,-1.4],[XB+11,1.4,3.8,XB+13,1.1,0],[XB+16.5,1.5,4.2,XB+18.5,1.3,-.8],[XB+19.3,1.55,4.5,XB+19.6,1.35,-1.2]],u1),b=[XB+21.15,1.5,2.9,XB+21.2,.62,.55];cam6(a.map((v,i)=>lerp(v,b[i],u2)),t,.015);
    heatG.visible=true;heatG.position.set(XB+21,.45,RZ);heatG.scale.set(4,.7,1);heatG.material.opacity=.2;CAPY=80;""")
block("t<S.without){ // 14.","""
    MB=35*whip(t,S.withg,.2);const u=E(S.withg,S.withg+.6);cam6(path([[XA+.9,.8,2.5,XA+.1,.45,.5],[XA+.45,.66,1.9,XA,.43,.5]],u),t,.01);
    const g=E(T.slides-.1,T.slides+.8);arrow(0,XA-.3+.12*g,.74,RZ+.08,1,.5);arrow(1,XA+.3-.12*g,.74,RZ+.08,-1,.5);BLUR=2.4;CAPY=72;""")
block("t<S.shove){ // 15.","""
    MB=35*whip(t,S.without,.2);const u=E(S.without,S.shove);cam6(path([[XK+4,1.0,3.4,XK+1,.7,.3],[XK-.9,1.1,3.9,XK-1.5,.9,0],[XK-1.1,1.05,3.5,XK-1.5,.88,0]],E(S.without,S.without+.7)),t,.012,.012*u);
    strain(t,XK-1.5,.52,RZ,u*.8);heatG.visible=true;heatG.position.set(XK-1.5,.45,RZ+.1);heatG.scale.set(4,.8,1);heatG.material.opacity=.15+.15*u;arrow(0,XK-2.25,.8,RZ+.1,1,.7);arrow(1,XK-.75,.8,RZ+.1,-1,.7);
    put(rival,XK-1.5,0,-1.3,.1);expr(rival,'sad');pose(rival,{...CROUCH,aR:[.9,1.2,.4],aL:[.9,1.2,.4],lean:.2,y:-.3+.02*Math.sin(t*20)});sweatOn(rival,t);BLUR=2.2;CAPY=76;""")
block("t<S.snake){ // 16.","""
    cam6(path([[XK-1.1,1.05,3.5,XK-1.5,.88,0],[XK-1.2,1.7,5.4,XK-1.6,1.1,-.3]],E(S.shove,T.sideways+.25)),t,.012,hit(t,T.sideways,.4)*1.6);
    put(rival,XK-1.5,0,-1.3-.4*bu,.1);expr(rival,bu>0?'wow':'sad');pose(rival,bu>0?{aR:[2.5,.2,.9],aL:[2.5,.2,.9],lean:-.25,y:.2*bump(t,T.sideways,T.sideways+.5)}:{...CROUCH,aR:[.9,1.2,.4],aL:[.9,1.2,.4],lean:.2});
    if(bu>0){puff(t,T.sideways,XK-1.5,.4,RZ+.5,1);mark(markE,rival,t,T.sideways);}else strain(t,XK-1.5,.52,RZ,.8);CAPY=78;""")
block("t<S.fine){ // 19.","""
    const u=U(S.derail,S.fine),x=lerp(XB-7,XK-4.2,1-Math.pow(1-cl(u/.62),2)),h=cl((t-T.hop)/.5),tip=ez(h);
    train(x,t,{v:4*(1-u),hop:.24*Math.sin(Math.min(1,h*1.4)*PI)+.12*tip,roll:-.3*tip,yaw:-.2*tip,smoke:1-.5*tip});
    if(u>.18&&h<1)spray(t,S.derail,x+1.3,.5,RZ*.9,1.2,-1);if(h>0)puff(t,T.hop,x+1.6,.4,RZ+.6,1);
    cam6(path([[XK-1.2,1.7,6.4,XK-6,1.4,0],[XK-1.4,1.65,6.2,XK-4.6,1.35,0]],u),t,.02,hit(t,T.hop,.4)*1.5+.01*u);CAPY=80;""")
block("t<S.sound){ // 21.","""
    const u=U(S.click,S.sound),x=lerp(XA-9,XA+1.5,u);let b=0;CK.forEach(c=>b+=hit(t,c,.12));train(x,t,{v:5,y:.25*b});
    cam6(path([[XA+5.6,1.5,5.4,XA-2,1.45,0],[XA+6,1.6,5.6,XA+2,1.45,0]],u),t,.02,b*.35);MB=3;CAPY=80;""")
block("t<S.trick){ // 24+25.","""
    MB=45*whip(t,S.modern,.24);const u=E(S.modern,S.nogap2),w=t<S.nogap2;
    put(crew,XW-.3,0,-.15,.25);expr(crew,w?'focus':'happy');torch.visible=w;pose(crew,w?{...CROUCH,aR:[.2,.75,.25],aL:[.3,.5,.9],lean:.35,hx:.25}:{...CROUCH,aR:[.3,.4,.8],aL:[1.5,.3,0,1.9],lean:.1});
    if(w){const f=.6+.4*Math.sin(t*47)*Math.sin(t*31);flash.visible=true;flash.position.set(XW,.52,RZ+.12);flash.scale.setScalar(1.0+.8*f);flash.material.opacity=.9;spray(t,S.modern,XW,.5,RZ,.9);weld.m.emissiveIntensity=2;}else{weld.m.emissiveIntensity=2*(1-E(S.nogap2,S.trick));}
    if(!w){const en=E(S.nogap2,S.nogap2+.35);put(rival,XW+2.2-en*.95,0,-1.3,-.5);expr(rival,'sad');pose(rival,{...CROUCH,aR:[.4,1.6,.2,2.2],aL:[.4,.3,.8],lean:.25,hy:.2});mark(markQ,rival,t,S.nogap2+.3);}
    const c=path([[XW+3.5,1.3,4.6,XW+.6,1.0,-.3],[XW+.7,1.15,4.0,XW-.1,.9,0],[XW+.75,1.1,4.5,XW+.45,.9,0]],w?u*.5:.5+.5*E(S.nogap2,S.nogap2+.4));cam6(c,t,.015);BLUR=1.8;CAPY=78;""")
block("t<S.pre){ // 27.","""
    MAP.visible=true;const u=E(S.britain,S.pre);const[px,py]=MAP.pj([-1.6,52.6]);const mxw=(px/1024-.5)*10.24,myw=(.5-py/1400)*14;MAP.pin.position.set(mxw,myw+3*(1-pop(t,S.britain+.3,.3)),.3);MAP.pin.rotation.x=.5;MAP.pin.scale.setScalar(1.3);
    const d=lerp(11.5,8.5,u),cx=cl(mxw,-5.12+.235*d,5.12-.235*d),cy=cl(myw+.6,-7+.41*d,7-.41*d);camera.position.set(cx,80+cy,-20+d);camera.lookAt(cx,80+cy,-20);FOC=[0,0,0];BLUR=0;MB=30*whip(t,S.britain,.18);scene.fog=null;CAPY=82;""")
block("t<S.paint){ // 28+29.","""
    MB=35*whip(t,S.pre,.2);const u=E(S.pre,S.pre+.8),g=.5+.5*Math.sin(t*5);arrow(0,XT+.62+.1*g,1.02,RZ+.3,1,.7);arrow(1,XT-.62-.1*g,1.02,RZ+.3,-1,.7);
    TEN.nd.rotation.z=-1.2+1.2*E(S.setfor,T.k27+.3)+.05*Math.sin(t*14)*(1-E(T.k27,T.k27+.6));
    put(crew,XT-.78,0,-1.2,.35);expr(crew,t>T.k27+.3?'happy':'focus');pose(crew,{aR:[.4,1.3,.3],aL:[.4,1.3,.3],lean:.3+.04*Math.sin(t*5),y:-.05});
    cam6(path([[XT+1.6,1.6,5.6,XT+.3,1.05,0],[XT+.3,1.45,5.3,XT-.1,1.05,0],[XT-.1,1.4,3.6,XT-.25,1.25,.2]],t<S.setfor?u*.5:.5+.5*E(S.setfor,T.k27)),t,.015);BLUR=1.8;CAPY=76;""")
block("t<S.never){ // 30+31.","""
    MB=35*whip(t,S.paint,.2);const u=E(S.paint+.3,S.crazy+.6),x=lerp(-23.6,-21.2,u);paintW.forEach(p=>{p.visible=true;p.scale.x=Math.max(.001,x+.62+23.5);});
    put(crew,x,0,-.1,.95);expr(crew,'happy');roller.visible=true;pose(crew,{aR:[.15,.62+.05*Math.sin(t*10),.1],aL:[.3,.2,.5],lean:.3,lL:[.5*Math.sin(t*6),.2],lR:[-.5*Math.sin(t*6),.2]});
    const cz=t>=S.crazy;put(rival,-19.9,0,-1.45,-.25);expr(rival,t>T.works-.15?'joy':'sad');pose(rival,t>T.works-.15?{aR:[2.5,0,.3],aL:[2.5,0,.3],y:.06*Math.abs(Math.sin(t*9))}:{aR:[.5,.4,2.4,.3],aL:[.4,0,0],hz:.14,y:idle(t)});if(cz&&t<T.works-.15)mark(markQ,rival,t,S.crazy+.1);
    sunDisk.visible=sunCore.visible=true;sunDisk.position.set(-18,9,-24);sunCore.position.set(-18,9,-23.9);sunDisk.scale.setScalar(13+.4*Math.sin(t*5));sunCore.scale.setScalar(5);
    cam6(path([[-24.6,1.6,5.2,-23.2,1.0,0],[-22.4,1.7,5.6,-21.9,1.05,0],[-20.9,1.75,5.9,-20.6,1.1,-.3]],E(S.paint,S.crazy+.5)),t,.02);CAPY=80;""")
i=s.index("}else{ // 32+33.");j=s.index('{',i)+1;k=s.index("\n  }\n  if(t<S.never)",j)
s=s[:j]+"""
    MB=40*whip(t,S.never,.22);const u=E(S.never+.1,S.smart),u2=E(S.smart,FIN-.6);
    put(rival,XA+.78,0,-1.05,-.45);expr(rival,t<S.smart?'wow':'happy');pose(rival,{...CROUCH,aR:[.3,1.1,.5],aL:[.4,.3,.9],lean:.3,hy:.25,hx:.3,hz:.06*Math.sin(t*3)});
    put(hero,XA-.72,0,-1.45,.35);expr(hero,'joy');pose(hero,{aR:[2.4,0,.4],aL:[.5,0,0,1.5],y:.04*Math.abs(Math.sin(t*7))});
    const a=path([[XA+.6,1.5,5.4,XA,1.1,-.4],[XA+.2,1.35,5.0,XA,1.05,-.4]],u),b=[XA+.42,1.02,3.05,XA+.22,.92,0];cam6(a.map((v,i)=>lerp(v,b[i],u2)),t,.012);
    sunDisk.visible=true;sunDisk.position.set(XA-2.5,3.4,-30);sunDisk.scale.setScalar(14);sunDisk.material.color.set(0xffb060);BLUR=1.8;CAPY=80;
    if(t>S.smart)sparks.visible=true,sparks.children.forEach((s,i)=>{const a=i/26*6.28+t*.8;s.position.set(XA+Math.cos(a)*(.3+.1*s.u[0]),.5+Math.sin(a*2)*.14+.12,RZ+.12);s.scale.setScalar(i<10?.7+.5*Math.sin(t*9+i):.001);});"""+s[k:]
open(p,'w').write(s)
