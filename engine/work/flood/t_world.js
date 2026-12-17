// ===== test page for the flood world: 8 views, renderAt(t) picks view floor(t)
const TV=[
 {m:'day',lv:0,cam:[-4.2,2.9,37],at:[-14,9.5,52],fov:52},
 {m:'day',lv:0,cam:[.6,4.3,-34],at:[9,1.8,60],fov:50},
 {m:'day',lv:.25,br:[1,0,0],cam:[-15,5.5,-15],at:[-1,1.4,0],fov:48},
 {m:'day',lv:.5,br:[1,.8,0],cam:[34,52,-46],at:[-32,0,48],fov:50},
 {m:'day',lv:1,br:[1,0,0],cam:[-52,1.2,38],at:[-16,5,52],fov:50},
 {m:'winter',lv:1,ice:1,cam:[-60,2.2,70],at:[-20,5,45],fov:50},
 {m:'winter',lv:1,sl:1,cam:[-4,5,80],at:[-35,0,60],fov:50},
 {m:'dusk',lv:1,cam:[20,14,120],at:[-22,4,40],fov:52},
 {m:'day',lv:.25,br:[1,0,0],cam:[-2,30,.01],at:[-2,0,0],fov:50,nb:1},
 {m:'day',lv:.25,br:[1,0,0],cam:[-3,3,-22],at:[-3,1,0],fov:40,nb:1},
 {m:'gold',lv:0,cam:[2,5.2,20],at:[-18,6,50],fov:50},
];
function TCAM(p,l,fov){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);PU.F.value=Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=16;camera.updateProjectionMatrix();camera.updateMatrixWorld();}
window.renderAt=t=>{const v=TV[Math.min(TV.length-1,Math.floor(t))];W_mood(v.m);W_FLOOD.set(v.lv,v.ice||0,v.sl||0);(v.br||[0,0,0]).forEach((f,i)=>W_BREACH[i].set(f,t));TCAM(v.cam,v.at,v.fov);if(v.nb)PU.K.value=0;W_tick(t);
 const t0=performance.now();renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);window.LAST=performance.now()-t0;console.warn('ms',t,Math.round(window.LAST));};
document.getElementById('bg').remove();document.getElementById('glow').remove();window.ready=true;
