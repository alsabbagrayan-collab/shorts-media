# Builds the playbook reference sheets. Usage: python3 make.py <dir with flood don't-frames>
import sys,os
from PIL import Image,ImageDraw,ImageFont
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(H);E=os.path.dirname(R);D=sys.argv[1]
F=lambda s:ImageFont.truetype(os.path.join(E,'Montserrat.ttf'),s)
T={1:2.47,2:9.39,3:16.13,4:22.41,5:29.38,6:35.53,7:42.4,8:49.43,9:55.38,10:62.2,11:68.37,12:75.59}
tr=lambda i:Image.open(os.path.join(R,f'train_{i:02d}.jpg')).convert('RGB')
fl=lambda f:Image.open(os.path.join(D,f)).convert('RGB')
W,Hh=360,640
def card(im,top,sub,good,crop=None):
  if crop:im=im.crop(crop)
  im=im.resize((W,int(W*im.height/im.width)))
  c=Image.new('RGB',(W,im.height+120),(18,16,20));c.paste(im,(0,0));d=ImageDraw.Draw(c)
  d.rectangle([0,0,W-1,im.height-1],outline=(60,200,90) if good else (230,60,60),width=8)
  d.text((12,im.height+10),('DO  ' if good else "DON'T  ")+top,font=F(24),fill=(120,235,140) if good else (255,120,110))
  y=im.height+44
  for ln in sub:d.text((12,y),ln,font=F(18),fill=(230,230,230));y+=24
  return c
def sheet(name,title,cards):
  h=max(c.height for c in cards);S=Image.new('RGB',(len(cards)*(W+16)+16,h+90),(10,10,12));d=ImageDraw.Draw(S)
  d.text((16,20),title,font=F(34),fill=(255,217,26))
  for i,c in enumerate(cards):S.paste(c,(16+i*(W+16),80))
  S.save(os.path.join(H,name),quality=88)
sheet('01_hook.jpg','RULE 1-5  HOOK: act at 0.0 s, worse by 9 s, turn by 12 s',[
 card(tr(1),'0.0-2.5 s  the act',['Voice starts at 0.00 s.','A guard cuts his passengers loose.','No year, no place, no title card.'],1),
 card(tr(2),'9.4 s  make it worse',['"The express just left them behind."','Each beat makes it crazier.','Still no context.'],1),
 card(tr(3),'16.1 s  context after turn',['Turn "But he did it on purpose"','lands at 10.1 s. Only then the','1850s and the railway race.'],1)])
sheet('02_framing.jpg','RULE 9-10  FRAMING: star prop fills the frame, camera low and close',[
 card(tr(3),'prop fills frame',['Two engines fill ~70% of frame.','Camera at window height,','track leads to the horizon.'],1),
 card(tr(6),'busy and bright',['Coach, guard, fence, sheep, sky.','Every corner has something.','Median brightness 142.'],1),
 card(fl('o_63.jpg'),'empty ground',['Bottom half is bare dirt.','Hero small, nothing moving.','Read: cheap and boring.'],0),
 card(fl('o_29.jpg'),'tiny cast, flat water',['Two heads in a sheet of blue.','No big thing on screen.','Background soft mush.'],0)])
sheet('03_captions.jpg','RULE 11  CAPTIONS: 2-3 words, white, dark outline, spoken word yellow, gaps clear',[
 card(tr(8),'clean phrase',['"Brake too early," 3 words.','Letters ~70 px, 70% down.','Sits on grass, not a face.'],1,(0,1180,1080,1500)),
 card(tr(5),'one word lit',['Spoken word turns yellow.','Never on a face or the prop.'],1,(0,1150,1080,1500)),
 card(fl('c_10.9.jpg'),'words touching',['"On purpose" reads "Onpurpose".','Outlines merge (fixed Dec 18:','wider word gap).'],0,(0,1050,1080,1400)),
 card(fl('c_59.3.jpg'),'muddy bottom',['Brown vignette and blur','under the caption.','Keep the lower third clean.'],0,(0,1050,1080,1400))])
B={1:'ACT',2:'WORSE',3:'CONTEXT',4:'METHOD',5:'STAKES',6:'METHOD',7:'BIG THING',8:'TENSION',9:'TENSION',10:'PAYOFF',11:'SPREAD',12:'DUSK + FLIP'}
w2,h2=200,356;S=Image.new('RGB',(12*w2+26,h2+180),(10,10,12));d=ImageDraw.Draw(S)
d.text((14,16),'RULE 12-14  BEATS: the train Short, 78 s, 10.6 cuts/min, frame every ~6.5 s',font=F(32),fill=(255,217,26))
for i in range(1,13):
  x=14+(i-1)*w2;S.paste(tr(i).resize((w2-6,h2)),(x,70))
  d.text((x+4,h2+78),f'{T[i]:.1f} s',font=F(22),fill=(255,255,255));d.text((x+4,h2+108),B[i],font=F(20),fill=(120,235,140))
d.text((14,h2+144),'Turn 10.1 s  |  tension in short lines 49-58 s ("Slower. Slower.")  |  sunset ending, last line flips the title at 76-78 s, then the viewer question',font=F(20),fill=(220,220,220))
S.save(os.path.join(H,'04_beats.jpg'),quality=88)
