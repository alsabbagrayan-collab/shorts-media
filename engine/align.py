# Word timings for captions: script.txt + voice.raw (16 kHz mono s16le) -> words.json
# Works on any script: unknown words get a pronunciation from cmudict, then from spelling rules.
# pip install pocketsphinx cmudict num2words
import re, json, sys
from pocketsphinx import Decoder
try:
    import cmudict; CMU = cmudict.dict()
except Exception: CMU = {}
try:
    from num2words import num2words
except Exception: num2words = None

text = open('script.txt').read()
disp = text.split()

def norm(w):
    return re.sub(r"[^a-z0-9' ]", "", w.lower().replace("’", "'")).strip("'")

def number_words(n):
    v = int(n)
    if num2words is None: return [n]
    s = num2words(v, to='year') if 1100 <= v <= 1999 else num2words(v)
    return re.sub(r"[^a-z ]", " ", s.replace(" and ", " ")).split()

DI = [("tion","SH AH N"),("sion","ZH AH N"),("ough","OW"),("igh","AY"),("tch","CH"),("sch","SH"),("ch","CH"),("sh","SH"),("th","TH"),
      ("ph","F"),("wh","W"),("ck","K"),("ng","NG"),("qu","K W"),("ee","IY"),("ea","IY"),("oo","UW"),("ou","AW"),("ow","OW"),("ai","EY"),
      ("ay","EY"),("oa","OW"),("oi","OY"),("oy","OY"),("au","AO"),("aw","AO"),("ie","IY"),("ei","EY"),("ue","UW"),("kh","K"),("zh","ZH")]
ONE = dict(a="AE",b="B",c="K",d="D",e="EH",f="F",g="G",h="HH",i="IH",j="JH",k="K",l="L",m="M",n="N",o="AA",p="P",q="K",r="R",s="S",
           t="T",u="AH",v="V",w="W",x="K S",y="IY",z="Z")
def spell(w):
    w = re.sub(r"[^a-z]", "", w); out = []; i = 0
    if len(w) > 3 and w.endswith("e") and w[-2] not in "aeiou": w = w[:-1]
    while i < len(w):
        for g, p in DI:
            if w.startswith(g, i): out.append(p); i += len(g); break
        else:
            out.append(ONE[w[i]]); i += 1
    return " ".join(out) or "AH"

toks = []; owner = []
for i, w in enumerate(disp):
    if w.startswith('['): continue   # inline voice tags like [casual] are not spoken
    n = norm(w.replace('-', ' ')).replace(' ', '-')
    if not n: continue
    parts = []
    for piece in re.split(r"(\d+|-)", n):
        if piece == '-': continue
        if not piece: continue
        parts += number_words(piece) if piece.isdigit() else [piece]
    for p in parts: toks.append(p); owner.append(i)

d = Decoder(samprate=16000, bestpath=False)
for t in sorted(set(toks)):
    if d.lookup_word(t) is not None: continue
    base = t[:-2] if t.endswith("'s") else t
    if d.lookup_word(base) is not None and t != base:
        pron = d.lookup_word(base) + " Z"
    elif base in CMU:
        pron = " ".join(re.sub(r"\d", "", p) for p in CMU[base][0]) + (" Z" if t != base else "")
    else:
        pron = spell(base) + (" Z" if t != base else "")
        print("guessed pronunciation:", t, "->", pron)
    d.add_word(t, pron, True)

d.set_align_text(" ".join(toks))
raw = open('voice.raw', 'rb').read()
d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
segs = [(s.word, s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg()
        if s.word not in ('<sil>', '<s>', '</s>') and not s.word.startswith('[')]
if len(segs) != len(toks): sys.exit(f"ALIGN FAILED: {len(segs)} segments for {len(toks)} words")
words = [None] * len(disp)
for (w, s, e), o in zip(segs, owner):
    if words[o] is None: words[o] = {'w': disp[o], 's': s, 'e': e}
    else: words[o]['e'] = e
words = [w for w in words if w]
json.dump(words, open('words.json', 'w'))
dur = len(raw) / 32000
print(f"{len(words)} words, voice {dur:.1f}s" + ("" if dur > 60.5 else "  ** NOT OVER 60 SECONDS: lengthen the script **"))
for w in words: print(f"{w['s']:.2f} {w['e']:.2f} {w['w']}")
