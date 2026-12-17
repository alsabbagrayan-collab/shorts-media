#!/usr/bin/env python3
# Story-to-set picker.  python3 work/sets/pick.py "a ship captain ties barrels to the hull to float it over a sandbar" [--last harbor]
# Prints the 3 best sets (from SETS.md "Good for"/title/description), their cams and spots, and the ready star props (props.js) that fit.
# --last NAME drops the set used in the last video (never the same set twice in a row).
import re,sys,os
D=os.path.dirname(os.path.abspath(__file__))
args=sys.argv[1:];last=None
if '--last' in args:i=args.index('--last');last=args[i+1];del args[i:i+2]
story=' '.join(args).lower()
if not story:sys.exit(__doc__ or 'usage: pick.py "story text" [--last setname]')
# words that mean the same thing for picking a place
SYN=[('train','railway','railroad','locomotive','engine','station','track','rail','tracks','signal'),('ship','boat','sailor','sea','ocean','harbour','harbor','port','captain','dock','fishing','fish','navy','sail','voyage'),
 ('river','canal','lock','barge','mill','water','flood','dam','bridge'),('desert','sand','dune','camel','oasis','sahara','caravan'),('egypt','pharaoh','pyramid','nile','papyrus','ancient'),
 ('rome','roman','aqueduct','empire','legion','arch'),('mine','miner','coal','gold','tunnel','shaft','dig','rush'),('ice','snow','arctic','antarctic','polar','frozen','glacier','expedition','sled','penguin'),
 ('mars','space','rover','planet','nasa','astronaut','rocket','alien','moon'),('rice','farm','farmer','crop','harvest','field','terrace','paddy','tea','village','asia','china','japan'),
 ('savanna','lion','elephant','zebra','safari','africa','wildlife','poacher','giraffe'),('fjord','viking','norway','whale','cliff','waterfall','glacier'),('jungle','rainforest','vine','tribe','amazon'),
 ('city','street','car','traffic','police','crime','night','neon'),('school','teacher','student','kid','class'),('hospital','doctor','nurse','medicine','disease','surgery','vaccine','patient'),
 ('plane','pilot','flight','airport','airplane','wing','fly'),('mountain','climb','peak','summit','avalanche'),('factory','industrial','workers','strike','steam','iron'),('construction','build','concrete','crane','engineer','engineering','bridge')]
def stem(w):
  for s in ('ing','ers','ies','es','ed','er','s'):
    if len(w)>4 and w.endswith(s):return w[:-len(s)]
  return w
def words(t):return {stem(w) for w in re.findall(r'[a-z]+',t.lower()) if len(w)>2}
def expand(ws):
  out=set(ws)
  for g in SYN:
    gs={stem(x) for x in g}
    if gs&ws:out|=gs
  return out
SW=expand(words(story))
sets=[];cur=None
for line in open(os.path.join(D,'SETS.md')):
  m=re.match(r'^## (\w+)(?:\s+[—-]\s+(.*))?',line)
  if m:cur={'name':m.group(1),'title':m.group(2) or '','text':'','good':'','cams':'','spots':''};sets.append(cur);continue
  if not cur:continue
  l=line.strip();k=re.match(r'^-?\s*\*\*(\w[\w/ ]*):\*\*\s*(.*)',l) or re.match(r'^(Good for|Cams|Spots|Time|Palette|Mood|Weather)[^:]*:\s*(.*)',l)
  if k:
    key=k.group(1).lower()
    if key.startswith('good'):cur['good']=k.group(2)
    elif key.startswith('cams'):cur['cams']=k.group(2)
    elif key.startswith('spots'):cur['spots']=k.group(2)
    else:cur['text']+=' '+k.group(2)
  else:cur['text']+=' '+l
def score(s):
  g=expand(words(s['good']));t=words(s['title']+' '+s['text']+' '+s['name'])
  return 3*len(SW&g)+len(SW&t)
ranked=sorted((s for s in sets if s['name']!=last),key=score,reverse=True)
props=[]
src=open(os.path.join(D,'props.js')).read()
for m in re.finditer(r"defProp\('(\w+)',\{title:'([^']*)'[^}]*?desc:'([^']*)'",src):
  sc=len(SW&expand(words(m.group(1)+' '+m.group(2))))*3+len(SW&words(m.group(3)))
  if sc:props.append((sc,m.group(1),m.group(2)))
props.sort(reverse=True)
print('Story:',story[:90]+('...' if len(story)>90 else ''))
for s in ranked[:3]:
  print('\n%-11s score %2d  %s'%(s['name'],score(s),s['title']))
  print('  good for:',s['good'][:110]);print('  cams:',s['cams'][:110]);print('  spots:',s['spots'][:110])
print('\nStar props:',', '.join('%s (%s)'%(p[1],p[2]) for p in props[:4]) or 'none fit: build one by hand (glossy paint, brass, lettering), or use the nearest prop')
print("Shots: SHOT.all(SETS.<set>,'<spot>') gives low, push, pull, glide, crane, arc, high, reveal at any spot; SHOT.track(S,from,to) runs beside a route.")
