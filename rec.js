import {Muxer,ArrayBufferTarget} from 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.mjs';
const W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
const $=id=>document.getElementById(id);
function comp(){
  x.globalCompositeOperation='source-over';x.globalAlpha=1;const PURE=window.PURE;x.filter=PURE?'none':'saturate(1.25) contrast(1.07) brightness(1.02)';
  x.fillStyle='#000';x.fillRect(0,0,W,H);if($('bg'))x.drawImage($('bg'),0,0);x.drawImage($('c'),0,0);x.filter='none';
  const gl=$('glow');if(gl){x.globalCompositeOperation='screen';x.drawImage(gl,0,0,W,H);}
  const n=+getComputedStyle($('night')).opacity;if(n>0){x.globalCompositeOperation='multiply';x.globalAlpha=n;x.fillStyle='#07124a';x.fillRect(0,0,W,H);x.globalAlpha=1;}
  let g;if(!PURE){   // PURE (train-engine builds): the page grades itself, skip the extra glow/tint/vignette
  x.globalCompositeOperation='screen';g=x.createRadialGradient(.88*W,.06*H,0,.88*W,.06*H,.62*Math.max(W,H));g.addColorStop(0,'rgba(255,214,140,.34)');g.addColorStop(.52,'rgba(255,200,120,.10)');g.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.globalCompositeOperation='soft-light';x.fillStyle='rgba(255,160,70,.16)';x.fillRect(0,0,W,H);
  x.globalCompositeOperation='source-over';g=x.createRadialGradient(W/2,.45*H,.62*.55*H,W/2,.45*H,.72*H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(10,5,0,.2)');x.fillStyle=g;x.fillRect(0,0,W,H);}
  x.globalCompositeOperation='source-over';
  for(const e of document.querySelectorAll('#ui .t')){if(e.style.display==='none'||!e.textContent)continue;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);x.save();x.font=`900 ${parseFloat(cs.fontSize)*(r.width/e.offsetWidth||1)}px Mont`;x.textAlign='center';x.textBaseline='middle';const cx=r.left+r.width/2,cy=r.top+r.height/2;x.lineJoin='round';x.lineWidth=17*(r.width/e.offsetWidth||1);x.strokeStyle='#000';x.shadowColor='rgba(0,0,0,.5)';x.shadowOffsetY=8;x.shadowBlur=6;const parts=e.children.length?[...e.children].map(q=>[q.textContent,getComputedStyle(q).color]):[[e.textContent,cs.color]],sp=x.measureText(' ').width,ws=parts.map(q=>x.measureText(q[0]).width),tw=ws.reduce((m,v)=>m+v,0)+sp*(parts.length-1);x.textAlign='left';
    let px=cx-tw/2;parts.forEach((q,i)=>{x.strokeText(q[0],px,cy);px+=ws[i]+sp;});x.shadowColor='transparent';px=cx-tw/2;parts.forEach((q,i)=>{x.fillStyle=q[1];x.fillText(q[0],px,cy);px+=ws[i]+sp;});x.restore();}
  for(const e of document.querySelectorAll('#ui .lkc')){if(e.style.display==='none')continue;const op=+getComputedStyle(e).opacity;if(!(op>.01))continue;   // karaoke captions (work/look/captions.js, Dec 19): each word span with its own colour and scale
    for(const s of e.querySelectorAll('span')){const r=s.getBoundingClientRect(),cs=getComputedStyle(s),k=r.width/s.offsetWidth||1,fs=parseFloat(cs.fontSize)*k;
      x.save();x.globalAlpha=Math.min(1,op);x.font=`900 ${fs}px Mont`;x.textAlign='center';x.textBaseline='alphabetic';x.lineJoin='round';const cx=r.left+r.width/2,by=r.top+r.height/2+fs*.36;
      x.lineWidth=16*k;x.strokeStyle='#120d0a';x.shadowColor='rgba(10,6,4,.55)';x.shadowOffsetY=7*k;x.strokeText(s.textContent,cx,by);x.shadowColor='transparent';
      x.fillStyle=cs.color;x.fillText(s.textContent,cx,by);x.restore();}}
  for(const e of document.querySelectorAll('#ui .bub')){if(e.style.display==='none')continue;const cs=getComputedStyle(e),op=+cs.opacity;if(!(op>.01))continue;   // thought bubbles (Dec 17): rounded card + border + two tail dots, with scale/rotate/blur/grey
    const w=e.offsetWidth,h=e.offsetHeight,L=parseFloat(e.style.left),T=parseFloat(e.style.top),m=new DOMMatrix(cs.transform),bw=parseFloat(cs.borderTopWidth)||7,bg=cs.backgroundColor,fg=cs.color,bc=cs.borderTopColor;
    x.save();x.globalAlpha=Math.min(1,op);if(cs.filter&&cs.filter!=='none')x.filter=cs.filter;x.translate(L+w/2,T+h/2);x.transform(m.a,m.b,m.c,m.d,m.e,m.f);x.translate(-w/2,-h/2);
    x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.roundRect(0,10,w,h,56);x.fill();
    const dot=(cx,cy,r)=>{x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle=bc;x.fill();x.beginPath();x.arc(cx,cy,r-bw*.85,0,7);x.fillStyle=bg;x.fill();};
    dot(w*.46+21,h+23,21);dot(w*.42+14,h+48,14);
    x.fillStyle=bc;x.beginPath();x.roundRect(0,0,w,h,56);x.fill();x.fillStyle=bg;x.beginPath();x.roundRect(bw,bw,w-2*bw,h-2*bw,Math.max(4,56-bw));x.fill();
    x.fillStyle=fg;x.font=`900 ${cs.fontSize} Mont`;x.textAlign='center';x.textBaseline='middle';const ls=[];let cu='';e.childNodes.forEach(n=>{if(n.nodeType===3)cu+=n.textContent;else if(n.tagName==='BR'){ls.push(cu);cu='';}});ls.push(cu);const fz=parseFloat(cs.fontSize)*1.05;ls.forEach((l,i)=>x.fillText(l,w/2,h/2+2+(i-(ls.length-1)/2)*fz));x.restore();}
  for(const e of document.querySelectorAll('#ui .lb')){if(e.style.display==='none')continue;const cs=getComputedStyle(e),op=+cs.opacity;if(!(op>.01))continue;const r=e.getBoundingClientRect(),sc=r.width/e.offsetWidth||1,m=new DOMMatrix(cs.transform);
    x.save();x.globalAlpha=Math.min(1,op);x.translate(r.left+r.width/2,r.top+r.height/2);x.transform(m.a,m.b,m.c,m.d,0,0);const w=e.offsetWidth,h=e.offsetHeight;x.translate(-w/2,-h/2);
    const bg=cs.backgroundColor,badge=bg!=='rgb(255, 255, 255)'&&bg!=='rgba(0, 0, 0, 0)',top=badge?0:20,rr=badge?26:10;   // badge labels (red/green, Dec 11): own colour + dark rim, no red top strip
    x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.roundRect(0,10,w,h,rr);x.fill();x.fillStyle=badge?bg:'#fff';x.beginPath();x.roundRect(0,0,w,h,rr);x.fill();
    if(badge){x.lineWidth=8;x.strokeStyle='#141414';x.beginPath();x.roundRect(4,4,w-8,h-8,rr-4);x.stroke();}else{x.save();x.beginPath();x.roundRect(0,0,w,h,10);x.clip();x.fillStyle='#e53935';x.fillRect(0,0,w,20);x.restore();}
    x.font=`900 ${parseFloat(cs.fontSize)}px Mont`;x.fillStyle=cs.color;x.textAlign='center';x.textBaseline='middle';x.fillText(e.textContent,w/2,top+(h-top)/2+2);x.restore();}
  const f=+getComputedStyle($('fade')).opacity;if(f>0){x.globalAlpha=f;x.fillStyle='#fff';x.fillRect(0,0,W,H);x.globalAlpha=1;}
}
// motion blur (Dec 11): when the story sets window.MB>0 (SHOTS does on glides, whips and fast camera moves) a frame is the average
// of 3-5 sub-frames spread over up to half a frame interval (more MB = more sub-frames, longer streak). MB=0 frames render once.
const acc=document.createElement('canvas');acc.width=W;acc.height=H;const ax=acc.getContext('2d'),SHUT=.5;
function frameAt(t,mb,fps=30){const n=mb>0?(mb<.34?3:mb<.67?4:5):1;if(n<2){window.MB=0;renderAt(t);comp();return cv;}
  const sp=mb*SHUT/fps;ax.globalCompositeOperation='source-over';
  for(let j=0,m=0,tp=-1e9;j<n;j++){const tj=t-sp*(n-1-j)/(n-1);window.MB=0;window.MBCUT=-1e9;renderAt(tj);comp();
    if(window.MBCUT>tp)m=0;tp=tj;ax.globalAlpha=1/(++m);ax.drawImage(cv,0,0);}   // times only increase, the last is t; running average, restarted after a hard cut
  ax.globalAlpha=1;return acc;}
// sound (Dec 11): AUDIO(arrayBuffer) keeps an m4a/mp3 in this page's IndexedDB (survives reloads); record() muxes it in as AAC from second a
const idb=()=>new Promise((r,j)=>{const q=indexedDB.open('shorts',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>r(q.result);q.onerror=j;});
window.AUDIO=async buf=>{const d=await idb();await new Promise(r=>{const tx=d.transaction('f','readwrite');tx.objectStore('f').put(buf,'sound');tx.oncomplete=r;});return buf.byteLength;};
const audGet=async()=>{const d=await idb();return new Promise(r=>{const q=d.transaction('f').objectStore('f').get('sound');q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null);});};
window.record=async(a,b,name='',fps=30,opt={})=>{
  const buf=opt.audio===false?null:await audGet(),ab=buf?await new AudioContext({sampleRate:48000}).decodeAudioData(buf.slice(0)):null;
  const target=new ArrayBufferTarget(),mux=new Muxer({target,video:{codec:'avc',width:W,height:H},...(ab?{audio:{codec:'aac',sampleRate:48000,numberOfChannels:2}}:{}),fastStart:'in-memory'});
  if(ab){const ae=new AudioEncoder({output:(c,m)=>mux.addAudioChunk(c,m),error:e=>console.error(e)});ae.configure({codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:192e3});
    const s0=Math.round(a*48000),s1=Math.min(ab.length,Math.round(b*48000)),ch=[0,1].map(i=>ab.getChannelData(Math.min(i,ab.numberOfChannels-1))),N=1024;
    for(let s=s0;s<s1;s+=N){const n=Math.min(N,s1-s),d=new Float32Array(n*2);d.set(ch[0].subarray(s,s+n),0);d.set(ch[1].subarray(s,s+n),n);
      const ad=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round((s-s0)*1e6/48000),data:d});ae.encode(ad);ad.close();}
    await ae.flush();}
  const enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>console.error(e)});
  enc.configure({codec:'avc1.640033',width:W,height:H,bitrate:14e6,framerate:fps,hardwareAcceleration:'prefer-hardware'});
  const t0=performance.now();let tr=0;
  let mb=0;   // blur for a frame comes from the frame before (renders stay in time order); only blurred frames cost extra
  for(let f=Math.round(a*fps);f<Math.round(b*fps);f++){const q=performance.now(),out=frameAt(f/fps,mb,fps);mb=window.MB||0;tr+=performance.now()-q;const vf=new VideoFrame(out,{timestamp:Math.round((f-a*fps)*1e6/fps),duration:Math.round(1e6/fps)});enc.encode(vf,{keyFrame:f%30===0});vf.close();while(enc.encodeQueueSize>8)await new Promise(r=>setTimeout(r,1));}
  await enc.flush();mux.finalize();const ms=performance.now()-t0;
  if(name){const u=URL.createObjectURL(new Blob([target.buffer],{type:'video/mp4'})),l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();}
  return {frames:Math.round((b-a)*fps),ms:Math.round(ms),perFrame:+(ms/((b-a)*fps)).toFixed(1),renderMs:+(tr/((b-a)*fps)).toFixed(1),bytes:target.buffer.byteLength};
};
window.COMP=()=>{comp();return cv;};window.recReady=true;
// ---- review helpers (Dec 11): SHEET(times,{cols,sc,crop,mb}) (mb:0 = no motion blur) draws frames as a contact sheet over the page for a screenshot; FRAME(t,crop) shows one frame 1:1; HIDE() removes it
window.SHEET=(times,{cols=8,sc=.17,crop=null,mb=1}={})=>{let v=document.getElementById('viewer');if(!v){v=document.createElement('canvas');v.id='viewer';v.style.cssText='position:fixed;left:0;top:0;z-index:99;background:#222';document.body.appendChild(v);}
  const[cx,cy,cw,ch]=crop||[0,0,W,H],w=Math.round(cw*sc),h=Math.round(ch*sc),rows=Math.ceil(times.length/cols);v.width=cols*w*2;v.height=rows*(h+14)*2;v.style.width=cols*w+'px';v.style.height=rows*(h+14)+'px';const g=v.getContext('2d');g.scale(2,2);g.fillStyle='#222';g.fillRect(0,0,v.width,v.height);
  times.forEach((t,i)=>{window.MB=0;renderAt(t);comp();const out=mb&&window.MB>0?frameAt(t,window.MB):cv,X=(i%cols)*w,Y=Math.floor(i/cols)*(h+14);g.drawImage(out,cx,cy,cw,ch,X,Y,w,h);g.fillStyle='#ff0';g.font='11px sans-serif';g.fillText((+t).toFixed(2),X+3,Y+h+11);});return[v.width/2,v.height/2];};
window.FRAME=(t,crop=[0,0,W,H],sc=1)=>SHEET([t],{cols:1,sc,crop});
window.HIDE=()=>{const v=document.getElementById('viewer');if(v)v.remove();};
