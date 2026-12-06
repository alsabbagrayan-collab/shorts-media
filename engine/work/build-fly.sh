#!/bin/bash
# builds engine/fly.js from: new head + character/helper code of the old engine + jar prop + new body
cd "$(dirname "$0")/.."
python3 - "${1:-jar-fly-story.js}" <<'PY'
import sys;STORY=sys.argv[1]
src=open('stories/forger.js').read().split('\n')
i0=next(i for i,l in enumerate(src) if l.startswith('function grad'));i1=next(i for i,l in enumerate(src) if l.startswith('function snap'))
a0=next(i for i,l in enumerate(src) if 'ACTION LIBRARY' in l);a1=next(i for i,l in enumerate(src) if 'THE FREE PAINTINGS' in l)
jar=open('work/jar-story.js').read().split('\n')
j0=next(i for i,l in enumerate(jar) if l.startswith('const JPTS'));j1=next(i for i,l in enumerate(jar) if l.startswith('const JAR=mkJar'))
body=(open('work/fly-world.js').read()+open('work/'+STORY).read()).replace('/*JARCODE*/','\n'.join(jar[j0:j1]).replace('function mkToad(','function mkToadOld(').replace('ra-.13);g.Tt.push(t);','ra-.1);g.Tt.push(t);'))
chars='\n'.join(src[i0:i1+1])
old="new THREE.SphereGeometry(.318,28,12,0,2*PI,0,PI*.36),hc,[0,.005,-.035]"
assert old in chars   # smooth hairline: a slightly larger, finer cap that does not cut through the head in a zigzag
chars=chars.replace(old,"new THREE.SphereGeometry(.337,48,24,0,2*PI,0,PI*.37),hc,[0,.0,-.022]")
open('fly.js','w').write(open('work/fly-head.js').read()+chars+'\n'+'\n'.join(src[a0:a1])+'\n'+body)
PY
