# Final sound: voice + light sound effects (+ optional music bed) -> sound.m4a
# usage: python3 mix.py voice_raw.mp3 [cues.json] [music/bed.mp3]
# cues.json = [[seconds, "pop"|"whoosh"|"ding"|"thud"|"sparkle"|"splash"|"clank"|"creak"], ...]  (python3 shot.py cues > writes it from the timeline)
import sys, json, subprocess, os, wave
import numpy as np
SR = 48000
def env(n, a=.005, d=.2):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)
def pop():
    n = int(.09 * SR); t = np.arange(n) / SR; f = 420 + 700 * (t / .09)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .025)
def whoosh():
    n = int(.32 * SR); x = np.random.default_rng(3).standard_normal(n)
    k = np.exp(-np.arange(200) / 30.); x = np.convolve(x, k / k.sum(), 'same')
    t = np.arange(n) / n
    return x * np.sin(np.pi * t) ** 2 * 2.2
def ding():
    n = int(.7 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1318.5 * t) + .5 * np.sin(2 * np.pi * 1975.5 * t) + .25 * np.sin(2 * np.pi * 2637 * t)) * env(n, .002, .16) * .6
def thud():
    n = int(.25 * SR); t = np.arange(n) / SR; f = 130 * np.exp(-t / .08) + 50
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .003, .07) * 1.4
def sparkle():
    out = np.zeros(int(.5 * SR))
    for i, f in enumerate([1568, 2093, 2637, 3136]):
        n = int(.22 * SR); t = np.arange(n) / SR; s = int(i * .06 * SR)
        out[s:s + n] += np.sin(2 * np.pi * f * t) * env(n, .002, .06) * .45
    return out
def splash():
    n = int(.9 * SR); x = np.random.default_rng(5).standard_normal(n); t = np.arange(n) / SR
    k = np.exp(-np.arange(60) / 12.); x = np.convolve(x, k / k.sum(), 'same')
    return x * (np.minimum(t / .01, 1) * (np.exp(-t / .09) * .9 + np.exp(-t / .35) * .35)) * 1.6
def clank():
    n = int(.6 * SR); t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * t) * a for f, a in [(310, .6), (497, .45), (1210, .3), (1874, .2)]) * env(n, .001, .11) * .9
def creak():
    n = int(.5 * SR); t = np.arange(n) / SR; f = 180 + 60 * np.sin(2 * np.pi * 3 * t)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .3 + np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR) * .3
    k = np.exp(-np.arange(40) / 8.); s = np.convolve(s, k / k.sum(), 'same')
    return s * np.sin(np.pi * t / .5) ** 2 * .8
def _lp(x, k): return np.convolve(x, np.exp(-np.arange(k * 5) / k) / k, 'same')
def rumble():   # idling diesel: low chugging, fades in and out
    n = int(3.4 * SR); t = np.arange(n) / SR; x = _lp(np.random.default_rng(8).standard_normal(n), 90) * 9
    return (x * (.55 + .45 * np.maximum(0, np.sin(2 * np.pi * 9 * t))) + .35 * np.sin(2 * np.pi * 54 * t) * (.6 + .4 * np.sin(2 * np.pi * 9 * t))) * np.sin(np.pi * t / 3.4) ** .6
def gush():     # water pouring out
    n = int(3.0 * SR); t = np.arange(n) / SR; x = np.random.default_rng(9).standard_normal(n); x = _lp(x, 7) - _lp(x, 60)
    return x * (.8 + .2 * _lp(np.random.default_rng(10).standard_normal(n), 900) * 20) * np.minimum(t / .15, 1) * np.minimum((3.0 - t) / 1.0, 1) * 2
def horn():     # far train horn, three-note chord
    n = int(1.3 * SR); t = np.arange(n) / SR; s = sum(np.sin(2 * np.pi * f * t + .3 * np.sin(2 * np.pi * f * 2 * t)) for f in (311, 370, 466)) / 3
    return s * np.minimum(t / .08, 1) * np.minimum((1.3 - t) / .4, 1)
_N = [0]
def _rng(): _N[0] += 1; return np.random.default_rng(100 + _N[0])      # every step sounds a little different
def step():     # boot in dry snow: soft press, then a crunch of tiny grains
    r = _rng(); n = int(.2 * SR); t = np.arange(n) / SR; x = r.standard_normal(n); x = _lp(x, 4) - _lp(x, 26)
    g = np.zeros(n)
    for q in r.uniform(.005, .15, 26): i = int(q * SR); g[i:i + 260] += np.exp(-np.arange(len(g[i:i + 260])) / 60.) * r.uniform(.4, 1)
    return x * g * np.exp(-t / .09) * 4 + np.sin(2 * np.pi * 85 * t) * env(n, .004, .03) * .5
def boot():     # boot on a hard floor
    n = int(.14 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (140 * t)) * env(n, .001, .03) + _lp(_rng().standard_normal(n), 6) * env(n, .001, .012) * 2
def rung():     # boot on a metal rung
    n = int(.4 * SR); t = np.arange(n) / SR; k = _rng().uniform(.94, 1.07)
    return sum(np.sin(2 * np.pi * f * k * t) * a * np.exp(-t / d) for f, a, d in [(412, .5, .09), (1130, .35, .07), (2210, .2, .04)]) * np.minimum(t / .001, 1) + np.sin(2 * np.pi * 120 * t) * env(n, .001, .03) * .6
def lever():    # heavy lever: slide, then a clunk
    n = int(.5 * SR); t = np.arange(n) / SR; x = _rng().standard_normal(n); o = (_lp(x, 3) - _lp(x, 14)) * np.exp(-((t - .09) / .05) ** 2) * .8
    i = int(.17 * SR); c = clank()[:n - i]; o[i:] += c * .8; m = np.arange(n - i) / SR; o[i:] += np.sin(2 * np.pi * 92 * m) * np.exp(-m / .05) * .9
    return o
def tick():     # ice cracking
    r = _rng(); n = int(.3 * SR); o = np.zeros(n)
    for q in np.concatenate([[0], r.exponential(.045, 6).cumsum()]):
        i = int(q * SR)
        if i < n: m = np.arange(n - i) / SR; o[i:] += np.sin(2 * np.pi * r.uniform(1700, 4200) * m) * np.exp(-m / .006) * r.uniform(.4, 1)
    return o
def glass():    # a bottle bursting: hit, then falling tinkles
    r = _rng(); n = int(1.6 * SR); t = np.arange(n) / SR; x = r.standard_normal(n); o = (x - _lp(x, 5)) * np.exp(-t / .06) * .7
    for q in np.concatenate([r.uniform(0, .12, 22), r.uniform(.1, 1.15, 34)]):
        i = int(q * SR); m = np.arange(n - i) / SR; o[i:] += np.sin(2 * np.pi * r.uniform(2300, 7200) * m) * np.exp(-m / r.uniform(.015, .07)) * r.uniform(.08, .3) * (1 - q * .5)
    return o
def flap():     # birds taking off
    r = _rng(); n = int(1.5 * SR); t = np.arange(n) / SR; o = np.zeros(n)
    for b in range(5):
        x = r.standard_normal(n); x = _lp(x, 9) - _lp(x, 70); f = r.uniform(11, 15); o += x * np.maximum(0, np.sin(2 * np.pi * f * t + b)) ** 3
    return o * np.minimum(t / .05, 1) * (1 - t / 1.5) ** 1.5
SFX = dict(step=step, boot=boot, rung=rung, lever=lever, tick=tick, glass=glass, flap=flap, rumble=rumble, gush=gush, horn=horn, pop=pop, whoosh=whoosh, ding=ding, thud=thud, sparkle=sparkle, splash=splash, clank=clank, creak=creak)
GAP = dict(step=.12, boot=.12, rung=.12, tick=.12)
GAIN = dict(step=.10, boot=.10, rung=.07, lever=.11, tick=.09, glass=.13, flap=.10, rumble=.10, gush=.055, horn=.05, pop=.16, whoosh=.04, ding=.13, thud=.20, sparkle=.11, splash=.13, clank=.10, creak=.06)

voice = sys.argv[1]; cues = json.load(open(sys.argv[2])) if len(sys.argv) > 2 and os.path.exists(sys.argv[2]) else []
music = sys.argv[3] if len(sys.argv) > 3 and os.path.exists(sys.argv[3]) else None
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voice]))
bed = np.zeros(int((dur + 1) * SR)); last = {}
for t, name in sorted(cues):
    if name not in SFX or t - last.get(name, -9) < GAP.get(name, .35): continue   # never machine-gun the same sound
    last[name] = t; s = SFX[name]() * GAIN[name]; a = int(max(0, t - (.13 if name == 'whoosh' else 0)) * SR)   # a whoosh peaks on the cut, so it starts just before it
    if a < len(bed): bed[a:a + len(s)] += s[:len(bed) - a]
w = wave.open('/tmp/sfx.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(bed, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
ins = ['-i', voice, '-i', '/tmp/sfx.wav']; f = "[0:a]loudnorm=I=-16.5:TP=-1.5:LRA=11,volume=0.8dB,asplit=2[v][vk];"
if music:
    ins += ['-stream_loop', '-1', '-i', music]
    f += f"[2:a]atrim=0:{dur + .6},volume=0.16,afade=t=in:d=0.6,afade=t=out:st={dur - .4}:d=1[m0];[m0][vk]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[m];[v][1:a][m]amix=inputs=3:normalize=0,alimiter=limit=0.89:level=false[o]"
else:
    f += "[vk]anullsink;[v][1:a]amix=inputs=2:normalize=0,alimiter=limit=0.89:level=false[o]"
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', f, '-map', '[o]', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', 'sound.m4a'])
print('sound.m4a', f'{len(cues)} cues', 'with music' if music else 'no music bed')
