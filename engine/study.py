#!/usr/bin/env python3
"""Take a key frame apart, and hold a new still against it.

  python3 study.py history/engine-left-running/key_015.6.jpg                 numbers + study.jpg
  python3 study.py history/engine-left-running/key_015.6.jpg st_x/012.40.jpg  the saved frame on top, the new still under it

study.jpg, left to right: the frame | squint view (does it still read?) | light and dark in 5 steps | sharpness (white = in focus) | colour strength | palette.
Numbers are a guide to WHY one looks weaker, not a pass mark: a night shot or a close-up differs on purpose.
"""
import sys, cv2, numpy as np
W, HH = 360, 640
def look(p):
    a = cv2.imread(p); assert a is not None, p; a = cv2.resize(a, (1080, 1920), interpolation=cv2.INTER_AREA); s = cv2.resize(a, (W, HH), interpolation=cv2.INTER_AREA)
    lab = cv2.cvtColor(s, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] / 2.55; A, B = lab[..., 1] - 128, lab[..., 2] - 128; C = np.hypot(A, B)
    g = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY).astype(np.float32); e = cv2.resize(cv2.GaussianBlur(np.abs(cv2.Laplacian(g, cv2.CV_32F)), (0, 0), 14), (W, HH))
    f = e > np.percentile(e, 70); b = e < np.percentile(e, 40)                       # the in-focus, detailed part and the calm part
    K = s.reshape(-1, 3).astype(np.float32); cv2.setRNGSeed(1); _, lb, ct = cv2.kmeans(K, 6, None, (3, 30, .5), 3, cv2.KMEANS_PP_CENTERS); n = np.bincount(lb.ravel(), minlength=6); o = n.argsort()[::-1]
    warm, cool = ((B > 8) & (C > 10)).mean() * 100, ((B < -8) & (C > 10)).mean() * 100
    N = {'darkest / lightest (0-100)': f'{np.percentile(L, 2):.0f} / {np.percentile(L, 98):.0f}', 'contrast (spread of light)': round(float(L.std()), 1),
         'near-black %': round(float((L < 15).mean() * 100), 1), 'blown-white %': round(float((L > 97).mean() * 100), 1),
         'colour strength: subject / background': f'{C[f].mean():.0f} / {C[b].mean():.0f}', 'very strong colour %': round(float((C > 55).mean() * 100), 1),
         'warm % / cool %': f'{warm:.0f} / {cool:.0f}', 'focus: subject vs background': f'{e[f].mean() / max(e[b].mean(), .1):.0f}x', 'calm area %': round(float((e < 2.2).mean() * 100)),
         'palette': ' '.join('#%02x%02x%02x %d%%' % (*[int(v) for v in ct[i][::-1]], n[i] * 100 / n.sum()) for i in o)}
    q = cv2.GaussianBlur(s, (0, 0), 11); v = (np.clip(L // 20, 0, 4) * 60).astype(np.uint8); em = np.clip(e / np.percentile(e, 99) * 255, 0, 255).astype(np.uint8); cm = np.clip(C * 3, 0, 255).astype(np.uint8)
    pal = np.zeros((HH, 90, 3), np.uint8); y = 0
    for i in o: h = int(round(HH * n[i] / n.sum())); pal[y:y + h] = ct[i]; y += h
    pal[y:] = ct[o[-1]]; G = lambda m: cv2.cvtColor(m, cv2.COLOR_GRAY2BGR)
    return np.hstack([s, q, G(v), G(em), G(cm), pal]), N
if __name__ == '__main__':
    R = [look(p) for p in sys.argv[1:3]]; cv2.imwrite('study.jpg', np.vstack([r[0] for r in R]), [1, 88])
    for k in R[0][1]: print(f'{k:40}', '   |   '.join(str(r[1][k]) for r in R))
