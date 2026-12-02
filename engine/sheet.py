import sys,glob
from PIL import Image,ImageDraw
fs=sorted(sys.argv[2:]) ; cols=int(sys.argv[1]); w=360;h=640
rows=(len(fs)+cols-1)//cols
im=Image.new('RGB',(cols*w,rows*h))
for i,f in enumerate(fs):
    a=Image.open(f).resize((w,h)); ImageDraw.Draw(a).text((6,6),f.split('/')[-1][:-4],fill=(255,255,0)); im.paste(a,((i%cols)*w,(i//cols)*h))
im.save('sheet.jpg',quality=80); print(im.size)
