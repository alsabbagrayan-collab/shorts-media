import sys,subprocess,os
from playwright.sync_api import sync_playwright
mode=sys.argv[1]
# start the local file server ourselves if it is not already running
import socket,threading,http.server,functools
PORT=int(os.environ.get('PORT','8123'))   # give each parallel worker its own port
_s=socket.socket()
if _s.connect_ex(('127.0.0.1',PORT))!=0:
    h=functools.partial(http.server.SimpleHTTPRequestHandler,directory='.');h.log_message=lambda *a:None
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*a):pass
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),Q).serve_forever,daemon=True).start()
_s.close()
with sync_playwright() as p:
    br=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-gl=angle','--in-process-gpu','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-proxy-server','--disable-dev-shm-usage'])
    pg=br.new_page(viewport={'width':1080,'height':1920})
    pg.on('console',lambda m:print('JS:',m.text) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
    pg.on('pageerror',lambda e:print('ERR:',e,getattr(e,'stack','')))
    q=[x for x in [os.environ.get('Q'),'bg=0.5&noaa=1' if os.environ.get('FAST') else None] if x]   # Q='src=template&set=farm' picks another story file / options
    pg.goto(f'http://127.0.0.1:{PORT}/index.html'+('?'+'&'.join(q) if q else ''))
    pg.wait_for_function('window.ready===true',timeout=int(os.environ.get('READY_MS','240000')))
    if mode=='cues':
        import json; json.dump(pg.evaluate('window.CUES||[]'),open('cues.json','w')); print('cues.json written')
    elif mode=='stills':
        OUT=os.environ.get('OUT','stills');os.makedirs(OUT,exist_ok=True)
        for t in sys.argv[2:]:
            pg.evaluate(f'renderAt({t})'); pg.screenshot(path=f'{OUT}/{float(t):06.2f}.jpg',type='jpeg',quality=85)
    else:
        a,b,out=float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
        ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-preset','medium','-g','30',out],stdin=subprocess.PIPE)
        for f in range(round(a*30),round(b*30)):
            pg.evaluate(f'renderAt({f/30})'); ff.stdin.write(pg.screenshot(type='jpeg',quality=94))
        ff.stdin.close(); ff.wait()
    br.close()
