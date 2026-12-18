# Side-by-side look check: our stills (top row) against Segment Zero reference frames (bottom rows).
# Usage: python3 refcheck.py <stills folder> [prefix ...]   (default prefixes: sz_potato sz_willow train)
# Writes refcheck.jpg. Look at it before the full render, and send it to the user with the finished video.
import sys, glob, os
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__))
st = sorted(glob.glob(os.path.join(sys.argv[1], '*.jpg')) + glob.glob(os.path.join(sys.argv[1], '*.png')))
if not st: sys.exit('no stills in ' + sys.argv[1])
pre = sys.argv[2:] or ['sz_potato', 'sz_willow', 'train']
pick = lambda fs, n: [fs[round(i * (len(fs) - 1) / (n - 1))] for i in range(n)] if len(fs) > n else fs
rows = [('OURS', pick(st, 6))]
for p in pre:
    fs = sorted(glob.glob(os.path.join(here, 'reference', p + '_*.jpg')))
    if not fs: sys.exit('missing reference/' + p + '_*.jpg: stop, the reference frames are required')
    rows.append((p, pick(fs, 6)))
w, h = 300, 533
im = Image.new('RGB', (6 * w, len(rows) * h), 'black')
for r, (name, fs) in enumerate(rows):
    for c, f in enumerate(fs):
        a = Image.open(f).convert('RGB').resize((w, h))
        d = ImageDraw.Draw(a); d.rectangle((0, 0, 110, 18), fill=(0, 0, 0)); d.text((4, 3), name, fill=(255, 230, 0))
        im.paste(a, (c * w, r * h))
im.save('refcheck.jpg', quality=82)
print('refcheck.jpg', im.size, 'rows:', [n for n, _ in rows])
