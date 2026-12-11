import {Muxer,ArrayBufferTarget} from 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.mjs';
const W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
const $=id=>document.getElementById(id);
function comp(){
  x.globalCompositeOperation='source-over';x.globalAlpha=1;x.filter='saturate(1.25) contrast(1.07) brightness(1.02)';
  x.fillStyle='#000';x.fillRect(0,0,W,H);x.drawImage($('bg'),0,0);x.drawImage($('c'),0,0);x.filter='none';
  const gl=$('glow');if(gl){x.globalCompositeOperation='screen';x.drawImage(gl,0,0,W,H);}
  const n=+getComputedStyle($('night')).opacity;if(n>0){x.globalCompositeOperation='multiply';x.globalAlpha=n;x.fillStyle='#07124a';x.fillRect(0,0,W,H);x.globalAlpha=1;}
  x.globalCompositeOperation='screen';let g=x.createRadialGradient(.88*W,.06*H,0,.88*W,.06*H,.62*Math.max(W,H));g.addColorStop(0,'rgba(255,214,140,.34)');g.addColorStop(.52,'rgba(255,200,120,.10)');g.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.globalCompositeOperation='soft-light';x.fillStyle='rgba(255,160,70,.16)';x.fillRect(0,0,W,H);
  x.globalCompositeOperation='source-over';g=x.createRadialGradient(W/2,.45*H,.62*.55*H,W/2,.45*H,.72*H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(10,5,0,.2)');x.fillStyle=g;x.fillRect(0,0,W,H);
  for(const e of document.querySelectorAll('#ui .t')){if(e.style.display==='none'||!e.textContent)continue;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);x.save();x.font=`900 ${parseFloat(cs.fontSize)*(r.width/e.offsetWidth||1)}px Mont`;x.textAlign='center';x.textBaseline='middle';const cx=r.left+r.width/2,cy=r.top+r.height/2;x.lineJoin='round';x.lineWidth=17*(r.width/e.offsetWidth||1);x.strokeStyle='#000';x.shadowColor='rgba(0,0,0,.5)';x.shadowOffsetY=8;x.shadowBlur=6;x.strokeText(e.textContent,cx,cy);x.shadowColor='transparent';x.fillStyle=cs.color;x.fillText(e.textContent,cx,cy);x.restore();}
  for(const e of document.querySelectorAll('#ui .lb')){if(e.style.display==='none')continue;const cs=getComputedStyle(e),r=e.getBoundingClientRect(),sc=r.width/e.offsetWidth||1,m=new DOMMatrix(cs.transform);
    x.save();x.translate(r.left+r.width/2,r.top+r.height/2);x.transform(m.a,m.b,m.c,m.d,0,0);const w=e.offsetWidth,h=e.offsetHeight;x.translate(-w/2,-h/2);
    x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.roundRect(0,10,w,h,10);x.fill();x.fillStyle='#fff';x.beginPath();x.roundRect(0,0,w,h,10);x.fill();
    x.save();x.beginPath();x.roundRect(0,0,w,h,10);x.clip();x.fillStyle='#e53935';x.fillRect(0,0,w,20);x.restore();
    x.font=`900 ${parseFloat(cs.fontSize)}px Mont`;x.fillStyle=cs.color;x.textAlign='center';x.textBaseline='middle';x.fillText(e.textContent,w/2,20+(h-20)/2+2);x.restore();}
  const f=+getComputedStyle($('fade')).opacity;if(f>0){x.globalAlpha=f;x.fillStyle='#fff';x.fillRect(0,0,W,H);x.globalAlpha=1;}
}
window.record=async(a,b,name='',fps=30)=>{
  const target=new ArrayBufferTarget(),mux=new Muxer({target,video:{codec:'avc',width:W,height:H},fastStart:'in-memory'});
  const enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>console.error(e)});
  enc.configure({codec:'avc1.640033',width:W,height:H,bitrate:14e6,framerate:fps,hardwareAcceleration:'prefer-hardware'});
  const t0=performance.now();let tr=0;
  for(let f=Math.round(a*fps);f<Math.round(b*fps);f++){const q=performance.now();renderAt(f/fps);comp();tr+=performance.now()-q;const vf=new VideoFrame(cv,{timestamp:Math.round((f-a*fps)*1e6/fps)});enc.encode(vf,{keyFrame:f%30===0});vf.close();while(enc.encodeQueueSize>8)await new Promise(r=>setTimeout(r,1));}
  await enc.flush();mux.finalize();const ms=performance.now()-t0;
  if(name){const u=URL.createObjectURL(new Blob([target.buffer],{type:'video/mp4'})),l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();}
  return {frames:Math.round((b-a)*fps),ms:Math.round(ms),perFrame:+(ms/((b-a)*fps)).toFixed(1),renderMs:+(tr/((b-a)*fps)).toFixed(1),bytes:target.buffer.byteLength};
};
window.recReady=true;
// ---- review helpers (Dec 11): SHEET(times,{cols,sc,crop}) draws frames as a contact sheet over the page for a screenshot; FRAME(t,crop) shows one frame 1:1; HIDE() removes it
window.SHEET=(times,{cols=8,sc=.17,crop=null}={})=>{let v=document.getElementById('viewer');if(!v){v=document.createElement('canvas');v.id='viewer';v.style.cssText='position:fixed;left:0;top:0;z-index:99;background:#222';document.body.appendChild(v);}
  const[cx,cy,cw,ch]=crop||[0,0,W,H],w=Math.round(cw*sc),h=Math.round(ch*sc),rows=Math.ceil(times.length/cols);v.width=cols*w*2;v.height=rows*(h+14)*2;v.style.width=cols*w+'px';v.style.height=rows*(h+14)+'px';const g=v.getContext('2d');g.scale(2,2);g.fillStyle='#222';g.fillRect(0,0,v.width,v.height);
  times.forEach((t,i)=>{renderAt(t);comp();const X=(i%cols)*w,Y=Math.floor(i/cols)*(h+14);g.drawImage(cv,cx,cy,cw,ch,X,Y,w,h);g.fillStyle='#ff0';g.font='11px sans-serif';g.fillText((+t).toFixed(2),X+3,Y+h+11);});return[v.width/2,v.height/2];};
window.FRAME=(t,crop=[0,0,W,H],sc=1)=>SHEET([t],{cols:1,sc,crop});
window.HIDE=()=>{const v=document.getElementById('viewer');if(v)v.remove();};
