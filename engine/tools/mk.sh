# usage: mk.sh OUTDIR times...  -> renders stills and a contact sheet /tmp/OUT.jpg
O=$1; shift; cd /home/claude/shorts-media/engine && rm -rf $O && OUT=$O timeout 900 python3 shot.py stills "$@" 2>&1 | grep -iE "ERR|Error:" | head -3
python3 - "$O" <<'P'
import sys,glob
from PIL import Image,ImageDraw
fs=sorted(glob.glob(sys.argv[1]+'/*.jpg'));n=len(fs);c=min(n,6);r=(n+c-1)//c
s=Image.new('RGB',(c*300,r*533),'white');d=ImageDraw.Draw(s)
for i,f in enumerate(fs):
  im=Image.open(f).resize((300,533));s.paste(im,((i%c)*300,(i//c)*533));d.text(((i%c)*300+6,(i//c)*533+6),f.split('/')[-1][:-4],fill='red')
s.save(sys.argv[1]+'.jpg',quality=88)
P
