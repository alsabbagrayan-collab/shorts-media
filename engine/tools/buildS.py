import sys
import os
E2=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'   # the engine folder this script lives in
t=open(E2+'template.js').read();g=''.join(open(E2+f).read()+'\n' for f in sys.argv[1:])
a=t.index('// =================== SET');b=t.index('// =================== UI')
kitline=[l for l in t[a:b].split('\n') if l.startswith('const KIT=')][0]
t=t[:a]+kitline+'\n'+t[b:]
u0=t.index('function update(t){');u1=t.index('\n}\n',u0)+3
t=t[:u0]+g+t[u1:]
t=t.replace("both(people.map(p=>p.g),pets.map(a=>a.g));","")
t=t.replace("...Object.values(S).map(v=>[+v.toFixed(2),'whoosh'])]","...Object.values(S).map(v=>[+v.toFixed(2),'whoosh']),...XC.map(([v,n])=>[+v.toFixed(2),n])]")
open(E2+'main.js','w').write(t)
