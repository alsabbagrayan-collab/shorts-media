// ===== shot kit for puppet Shorts: one continuous camera with moves, focus pulls, word captions from a list =====
// cameras are [x,y,z, lookX,lookY,lookZ]; SK.move(from,to,u) eases between them, SK.orbit circles a point; SK.focus sets background blur
const SK={
  lerpCam:(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u)),
  // hero framings around a subject at (x,z): low and close with a wide lens, like the reference reels
  hero:(x,z,h=1.25,d=2.6,side=0)=>[x+side,0.9,z+d,x,h,z],
  two:(x,z,d=3.4)=>[x,1.05,z+d,x,1.2,z],
  wide:(x,z,d=6)=>[x,1.7,z+d,x,1.2,z-1],
  low:(x,z,d=2.2)=>[x,.45,z+d,x,1.35,z],
  move(from,to,u,t,drift=.01){const c=this.lerpCam(from,to,ez(cl(u)));camera.position.set(c[0]+Math.sin(t*.7)*drift,c[1]+Math.cos(t*.55)*drift*.7,c[2]);camera.lookAt(c[3],c[4],c[5]);},
  orbit(cx,cy,cz,r,h,a){camera.position.set(cx+Math.sin(a)*r,h,cz+Math.cos(a)*r);camera.lookAt(cx,cy,cz);},
  shake(t,at,amp=.05){if(t<at)return;const e=Math.exp(-(t-at)*7)*amp;camera.position.x+=Math.sin(t*71)*e;camera.position.y+=Math.cos(t*83)*e;},
  focus(b){BLUR=b;},
  // whip transition around each cut: the camera snaps sideways with a strong blur, so place changes feel fast (call after the camera is set)
  GRADE:'saturate(1.25) contrast(1.07) brightness(1.02)',
  whip(t,cuts,len=.2){const st=document.getElementById('stage');let w=0,sg=1;for(const c of cuts){const d=t-c;if(Math.abs(d)<len){w=1-Math.abs(d)/len;sg=d<0?1:-1;}}
    w=w*w;if(w>0)camera.rotateY(sg*.45*w);st.style.filter=this.GRADE+(w>0?` blur(${(w*16).toFixed(1)}px)`:'');},
  // word-by-word captions from a [{w,s,e}] list; key words (in KEY set) turn yellow like the reference
  KEY:new Set(),capSize:126,
  cap(t,W){let cur=null;for(let i=0;i<W.length;i++){const w=W[i],n=W[i+1],end=n&&n.s-w.e<.3?n.s:w.e+.22;if(t>=w.s-.02&&t<end){cur=w;break;}}
    if(!cur){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=cur.w;capEl.style.fontSize=SK.capSize+'px';capEl.style.color=this.KEY.has(clean(cur.w))?'#ffd91a':'#fff';
    capEl.style.top=CAPY+'%';const s=.86+.14*pop(t,cur.s-.02,.1);capEl.style.transform=`translate(-50%,-50%) scale(${s})`;},
  words:(txt,a,b)=>{const ws=txt.split(/\s+/).filter(Boolean),d=(b-a)/ws.length;return ws.map((w,i)=>({w,s:+(a+i*d).toFixed(2),e:+(a+(i+1)*d-.03).toFixed(2)}));},
};
