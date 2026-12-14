// Mac path sound when the cloud can't download the voice (Dec 11): run in the render page after the build loads.
// MIX(voiceArrayBuffer) mixes the voice (about -16 LUFS, limiter at -1 dBFS) with window.CUES sound effects, like mix.py, and calls AUDIO() with a WAV.
window.MIX=async voice=>{const SR=48000,vb=await new AudioContext({sampleRate:SR}).decodeAudioData(voice.slice(0)),L=vb.length,N=L+SR,v=new Float32Array(L);
  for(let c=0;c<vb.numberOfChannels;c++){const d=vb.getChannelData(c);for(let i=0;i<L;i++)v[i]+=d[i]/vb.numberOfChannels;}
  const B=SR*.4,H=SR*.1,pw=[];for(let s=0;s+B<=L;s+=H){let q=0;for(let i=s;i<s+B;i++)q+=v[i]*v[i];pw.push(q/B);}   // BS.1770-style gating, no K-weighting (speech reads about 1 dB hot, so aim 1 dB low)
  const lk=p=>-.691+10*Math.log10(p),g1=pw.filter(p=>lk(p)>-70),m1=g1.reduce((a,b)=>a+b,0)/g1.length,g2=g1.filter(p=>lk(p)>lk(m1)-10),lufs=lk(g2.reduce((a,b)=>a+b,0)/g2.length),gain=10**((-16.7-lufs)/20);
  const env=(n,a,d)=>Array.from({length:n},(_,i)=>Math.min(i/SR/a,1)*Math.exp(-i/SR/d)),out=new Float32Array(N);
  const sfx={pop:()=>{const n=.09*SR|0,e=env(n,.002,.025);let ph=0;return e.map((x,i)=>{ph+=2*Math.PI*(420+700*(i/SR/.09))/SR;return Math.sin(ph)*x;});},
    whoosh:()=>{const n=.32*SR|0,r=Array.from({length:n},()=>Math.random()*2-1),o=new Float32Array(n);let y=0;for(let i=0;i<n;i++){y+=(r[i]-y)/30;o[i]=y*4*Math.sin(Math.PI*i/n)**2*2.2;}return o;},
    ding:()=>{const n=.7*SR|0,e=env(n,.002,.16);return e.map((x,i)=>{const t=i/SR;return(Math.sin(2*Math.PI*1318.5*t)+.5*Math.sin(2*Math.PI*1975.5*t)+.25*Math.sin(2*Math.PI*2637*t))*x*.6;});},
    thud:()=>{const n=.25*SR|0,e=env(n,.003,.07);let ph=0;return e.map((x,i)=>{ph+=2*Math.PI*(130*Math.exp(-i/SR/.08)+50)/SR;return Math.sin(ph)*x*1.4;});},
    sparkle:()=>{const o=new Float32Array(.5*SR|0);[1568,2093,2637,3136].forEach((f,k)=>{const n=.22*SR|0,e=env(n,.002,.06),s=k*.06*SR|0;for(let i=0;i<n&&s+i<o.length;i++)o[s+i]+=Math.sin(2*Math.PI*f*i/SR)*e[i]*.45;});return o;},
    whistle:()=>{const n=1.1*SR|0,o=new Float32Array(n);let y=0;for(let i=0;i<n;i++){const t=i/SR,e=Math.min(t/.06,1)*Math.min((1.1-t)/.25,1),v=1+.004*Math.sin(2*Math.PI*5.5*t);y+=(Math.random()*2-1-y)/6;o[i]=e*((Math.sin(2*Math.PI*587*v*t)+.8*Math.sin(2*Math.PI*740*v*t)+.5*Math.sin(2*Math.PI*880*v*t))*.32+y*.12);}return o;}},
    G={whistle:.1,pop:.16,whoosh:.04,ding:.13,thud:.2,sparkle:.11},last={};
  for(const[t,n]of[...(window.CUES||[])].sort((a,b)=>a[0]-b[0])){if(!sfx[n]||t-(last[n]??-9)<.35)continue;last[n]=t;const s=sfx[n](),a=Math.max(0,t-(n==='whoosh'?.13:0))*SR|0;for(let i=0;i<s.length&&a+i<N;i++)out[a+i]+=s[i]*G[n];}
  for(let i=0;i<L;i++)out[i]+=v[i]*gain;
  let g=1,pk=0;const lim=.89,rel=1/(.05*SR);for(let i=0;i<N;i++){const a=Math.abs(out[i]),need=a>lim?lim/a:1;g=Math.min(need,g+(1-g)*rel);out[i]*=g;pk=Math.max(pk,Math.abs(out[i]));}
  const wav=new ArrayBuffer(44+N*4),d=new DataView(wav),w=(o,s)=>[...s].forEach((c,i)=>d.setUint8(o+i,c.charCodeAt(0)));
  w(0,'RIFF');d.setUint32(4,36+N*4,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,2,true);d.setUint32(24,SR,true);d.setUint32(28,SR*4,true);d.setUint16(32,4,true);d.setUint16(34,16,true);w(36,'data');d.setUint32(40,N*4,true);
  for(let i=0;i<N;i++){const s=Math.max(-1,Math.min(1,out[i]))*32767|0;d.setInt16(44+i*4,s,true);d.setInt16(46+i*4,s,true);}
  await AUDIO(wav);return{voiceLUFS:+lufs.toFixed(1),gainDb:+(20*Math.log10(gain)).toFixed(1),peak:+pk.toFixed(3),seconds:+(L/SR).toFixed(2),cues:Object.keys(last).length};};
