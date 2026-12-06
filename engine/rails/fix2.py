import re
p='rails/story.js';s=open(p).read()
def R(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b,1)
def block(cond,new):
    global s
    i=s.index(cond); j=s.index('{',i)+1
    m=re.search(r"\n  \}else ?(if\(t<S\.\w+\))?\{ //",s[j:])
    k=j+m.start()
    s=s[:j]+new+s[k:]
