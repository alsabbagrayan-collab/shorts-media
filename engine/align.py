import re, json
from pocketsphinx import Decoder, get_model_path
text = open('script.txt').read()
disp = text.split()
def norm(w):
    w = w.lower().replace("’","'")
    w = re.sub(r"[^a-z0-9']", "", w)
    return w
subs = {"farmers'":["farmers"],"cow's":["cows"]}
toks=[]; owner=[]
for i,w in enumerate(disp):
    n=norm(w)
    for p in subs.get(n,[n]):
        toks.append(p); owner.append(i)
d = Decoder(samprate=16000, bestpath=False)
# add missing words
miss=[t for t in set(toks) if d.lookup_word(t) is None]
print('missing',miss)
pron={"botswana":"B AA T S W AA N AH","biologist":"B AY AA L AH JH IH S T","rumps":"R AH M P S","butts":"B AH T S","neil":"N IY L","creeps":"K R IY P S","herds":"HH ER D Z","graze":"G R EY Z","ambush":"AE M B UH SH","prey":"P R EY","sneak":"S N IY K","grazed":"G R EY Z D","fences":"F EH N S IH Z"}
for t in miss: d.add_word(t, pron[t], True)
d.set_align_text(' '.join(toks))
raw=open('voice.raw','rb').read()
d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
segs=[(s.word,s.start_frame/100,(s.end_frame+1)/100) for s in d.seg() if s.word not in ('<sil>','<s>','</s>') and not s.word.startswith('[')]
print(len(segs),len(toks))
words=[None]*len(disp)
for (w,s,e),o in zip(segs,owner):
    if words[o] is None: words[o]={'w':disp[o],'s':s,'e':e}
    else: words[o]['e']=e
json.dump(words,open('words.json','w'))
for w in words: print(f"{w['s']:.2f} {w['e']:.2f} {w['w']}")
