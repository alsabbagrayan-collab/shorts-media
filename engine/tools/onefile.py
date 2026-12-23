import base64,json,subprocess,re,os
E='/home/claude/shorts-media/engine/'
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
m=open(E+'kettle.js').read()
a="await (await fetch('words.json')).json()"; assert a in m
m=m.replace(a,open(E+'work/kettle/words.json').read())
open(E+'_one_main.js','w').write(m)
r=open(E+'tools/macrec.js').read().replace('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.mjs','/tmp/one/node_modules/mp4-muxer/build/mp4-muxer.mjs')
k="vf.close();while(enc.encodeQueueSize>8)"; assert k in r
r=r.replace(k,"vf.close();if(f%6===0){window.PROG?.((f/fps-a)/(b-a));await new Promise(r=>setTimeout(r,0));}while(enc.encodeQueueSize>8)")
r=r.replace("l.click();l.remove();}","l.click();l.remove();window.OUT=u;}")
open(E+'_one_rec.js','w').write(r)
def bun(i,o):subprocess.run(['node_modules/.bin/esbuild',i,'--bundle','--format=esm','--minify','--target=es2022','--outfile='+o],check=True,capture_output=True)
bun(E+'_one_main.js','main.js');bun(E+'_one_rec.js','rec.js');os.remove(E+'_one_main.js');os.remove(E+'_one_rec.js')
esc=lambda s:s.replace('</script','<\\/script')
h='''<!DOCTYPE html><html><head><meta charset="utf-8"><title>Render the Short</title><style>
@font-face{font-family:Mont;src:url(data:font/ttf;base64,%s);font-weight:100 900}
html,body{margin:0;background:#101626;overflow:hidden}#stage{position:relative;width:1080px;height:1920px;overflow:hidden}canvas#c,canvas#bg{position:absolute;left:0;top:0}#fade{opacity:0}
#ov{position:fixed;inset:0;z-index:99;background:#101626;color:#fff;font:600 18px/1.5 Mont,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;text-align:center;padding:24px;box-sizing:border-box}
#ov h1{font-weight:900;font-size:34px;margin:0}#ov p{margin:0;max-width:34em;color:#c3cde4}#go,#sv{font:900 22px Mont,sans-serif;border:0;border-radius:16px;background:#ffc61a;color:#17120a;padding:18px 40px;cursor:pointer;text-decoration:none}#go:disabled{background:#3a4460;color:#c3cde4;cursor:default}#go:focus-visible,#sv:focus-visible{outline:3px solid #fff;outline-offset:3px}
#bar{width:min(420px,80vw);height:14px;border-radius:7px;background:#28324c;overflow:hidden}#bar i{display:block;height:100%%;width:0;background:#ffc61a}#ov video{height:min(60vh,640px);border-radius:16px}[hidden]{display:none!important}</style></head><body>
<div id="stage"><canvas id="bg" width="1080" height="1920"></canvas><canvas id="c" width="1080" height="1920"></canvas><canvas id="glow" width="270" height="480" style="display:none"></canvas><div id="night" style="opacity:0"></div><div id="leak"></div><div id="rays"></div><div id="warm"></div><div id="grade"></div><div id="ui"></div><div id="fade"></div></div>
<div id="ov"><h1>The engine she never turned off</h1><p id="msg">Loading the scene...</p><button id="go" disabled>Render video</button><div id="bar" hidden><i></i></div><video id="vid" controls playsinline hidden></video><a id="sv" hidden download="engine-left-running.mp4">Save again</a></div>
<script>const $m=document.getElementById('msg'),bad=e=>{$m.textContent='Something went wrong: '+(e&&e.message||e)+'. Send this message to Claude.';};addEventListener('error',e=>bad(e.error||e.message));addEventListener('unhandledrejection',e=>bad(e.reason));</script>
<script type="module">%s</script><script type="module">%s</script>
<script type="module">const $=i=>document.getElementById(i),SND='%s';
for(let i=0;i<240&&!(window.ready&&window.recReady);i++)await new Promise(r=>setTimeout(r,250));
if(!window.VideoEncoder||!window.AudioEncoder)$m.textContent='Please open this file in Google Chrome.';else if(window.ready){$m.textContent='Click once and keep this tab in front until it finishes.';$('go').disabled=false;}
$('go').onclick=async()=>{$('go').hidden=true;$('bar').hidden=false;const t0=performance.now();window.PROG=u=>{$('bar').firstChild.style.width=(u*100).toFixed(1)+'%%';const s=(performance.now()-t0)/1000;$m.textContent=u>.02?Math.round(u*100)+'%% done, about '+Math.max(1,Math.ceil(s/u*(1-u)/60))+' min left. Keep this tab in front.':'Starting...';};
try{const q=new URLSearchParams(location.search);await AUDIO(Uint8Array.from(atob(SND),c=>c.charCodeAt(0)).buffer);const vc={codec:'avc1.640033',width:1080,height:1920,bitrate:14e6,framerate:30,hardwareAcceleration:'prefer-hardware'};if(!(await VideoEncoder.isConfigSupported(vc)).supported){const o=VideoEncoder.prototype.configure;VideoEncoder.prototype.configure=function(c){return o.call(this,{...c,hardwareAcceleration:'no-preference'});};}const aac=(await AudioEncoder.isConfigSupported({codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:192e3})).supported;window.RES=await record(+(q.get('a')||0),+(q.get('b')||75.9),'engine-left-running.mp4',30,{audio:aac});$('bar').hidden=true;$m.textContent='Done! It is in your Downloads as engine-left-running.mp4. Drop it into the chat.';$('vid').src=$('sv').href=window.OUT;$('vid').hidden=$('sv').hidden=false;}catch(e){bad(e);}};
</script></body></html>'''%(b(E+'Montserrat.ttf'),esc(open('main.js').read()),esc(open('rec.js').read()),b(E+'work/kettle/sound.m4a'))
open('Render_the_Short.html','w').write(h);print(len(h)//1024,'KB')
