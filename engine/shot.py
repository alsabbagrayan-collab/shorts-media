import sys,subprocess,os
from playwright.sync_api import sync_playwright
mode=sys.argv[1]
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-proxy-server','--disable-dev-shm-usage'])
    pg=br.new_page(viewport={'width':1080,'height':1920})
    pg.on('console',lambda m:print('JS:',m.text) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
    pg.on('pageerror',lambda e:print('ERR:',e))
    pg.goto('http://127.0.0.1:8123/index.html'+('?bg=0.5&noaa=1' if os.environ.get('FAST') else ''))
    pg.wait_for_function('window.ready===true',timeout=60000)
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
