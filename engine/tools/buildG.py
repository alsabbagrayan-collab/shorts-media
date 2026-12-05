import json
t=open('/home/claude/shorts-media/engine/template.js').read();g=open('/home/claude/shorts-media/engine/work/golf.js').read()
a=t.index('// =================== SET');b=t.index('// =================== UI')
kit=t[a:b].split('\n');kitline=[l for l in kit if l.startswith('const KIT=')][0]
t=t[:a]+kitline+'\n'+t[b:]
u0=t.index('function update(t){');u1=t.index('\n}\n',u0)+3
t=t[:u0]+g+'\n'+t[u1:]
t=t.replace("both(people.map(p=>p.g),pets.map(a=>a.g));","both(GOLF,BALL,TEE);")
t=t.replace("only(dust);","only(dust,FLOW,TRAIL);")
t=t.replace("...Object.values(S).map(v=>[+v.toFixed(2),'whoosh'])]","...Object.values(S).map(v=>[+v.toFixed(2),'whoosh']),...XC.map(([v,n])=>[+v.toFixed(2),n])]")
open('/home/claude/shorts-media/engine/main.js','w').write(t)
W=[]
for txt,a,b in [("Why do golf balls have dimples?",.3,2.8),("Smooth balls drag a huge wake of air.",9.3,11.0),("Dimples make the air hug the ball.",11.4,13.2),("Tiny wake, less drag.",13.4,14.6),("So it flies twice as far.",15.6,17.3)]:
  ws=txt.split();d=(b-a)/len(ws)
  for i,w in enumerate(ws):W.append({"w":w,"s":round(a+i*d,2),"e":round(a+(i+1)*d-.03,2)})
json.dump(W,open('/home/claude/shorts-media/engine/words.json','w'))
