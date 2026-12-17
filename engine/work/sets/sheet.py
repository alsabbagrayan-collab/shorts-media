# Contact sheet for one set: python3 work/sets/sheet.py NAME [OUTNAME] -> /tmp/sets/NAME/sheet.jpg (+ full-size stills in that folder)
# Stills: start and end of every cam, 8 orbit angles, top view.  Needs CHROME (headless chrome path) in the env.
import sys,os,subprocess,json
from PIL import Image,ImageDraw
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
n=sys.argv[1];outn=sys.argv[2] if len(sys.argv)>2 else 'sets_main';port=str(8200+abs(hash(n))%600)
src=open('work/sets/%s.js'%n).read() if os.path.exists('work/sets/%s.js'%n) else ''
import re
cb=src[src.find('const cams') if 'const cams' in src else src.find('cams'):];cb=cb[:cb.find('};')] if 'cams' in src else ''
nc=int(os.environ.get('NC','0')) or len(re.findall(r'^\s*[A-Za-z0-9_]+\s*:\s*\[',cb,re.M))
ts=[]
for j in range(nc):ts+=[j*2.5+.05,j*2.5+2.45]
ts+=[nc*2.5+k for k in range(8)]+[nc*2.5+8.7]
ts=os.environ.get('TS',' '.join('%.2f'%x for x in ts)).split()
D='/tmp/sets/'+n+os.environ.get('SUF','');os.makedirs(D,exist_ok=True)
for f in os.listdir(D):os.remove(os.path.join(D,f))
env=dict(os.environ,Q='src=%s&set=%s&nolabel=1'%(outn,n)+os.environ.get('QX',''),OUT=D,PORT=port)
r=subprocess.run(['python3','shot.py','stills']+ts,env=env,capture_output=True,text=True)
print('\n'.join(l for l in (r.stdout+r.stderr).splitlines() if 'GPU stall' not in l and 'Automatic fallback' not in l)[-3000:])
fs=sorted(f for f in os.listdir(D) if f.endswith('.jpg'))
cols=6;w,h=270,480;rows=(len(fs)+cols-1)//cols
sh=Image.new('RGB',(cols*w,rows*h),'black');d=ImageDraw.Draw(sh)
for i,f in enumerate(fs):sh.paste(Image.open(os.path.join(D,f)).resize((w,h)),((i%cols)*w,(i//cols)*h));d.text(((i%cols)*w+6,(i//cols)*h+6),f[:-4],fill='yellow')
sh.save(D+'/sheet.jpg',quality=88);print('sheet',D+'/sheet.jpg',len(fs),'stills')
