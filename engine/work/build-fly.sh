#!/bin/bash
# builds engine/fly.js from: new head + character/helper code of the old engine + jar prop + new body
cd "$(dirname "$0")/.."
python3 - <<'PY'
src=open('stories/forger.js').read().split('\n')
i0=next(i for i,l in enumerate(src) if l.startswith('function grad'));i1=next(i for i,l in enumerate(src) if l.startswith('function snap'))
a0=next(i for i,l in enumerate(src) if 'ACTION LIBRARY' in l);a1=next(i for i,l in enumerate(src) if 'THE FREE PAINTINGS' in l)
jar=open('work/jar-story.js').read().split('\n')
j0=next(i for i,l in enumerate(jar) if l.startswith('const JPTS'));j1=next(i for i,l in enumerate(jar) if l.startswith('const JAR=mkJar'))
body=open('work/fly-body.js').read().replace('/*JARCODE*/','\n'.join(jar[j0:j1]))
open('fly.js','w').write(open('work/fly-head.js').read()+'\n'.join(src[i0:i1+1])+'\n'+'\n'.join(src[a0:a1])+'\n'+body)
PY
