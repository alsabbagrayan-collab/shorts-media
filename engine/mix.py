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
SFX = dict(rumble=rumble, gush=gush, horn=horn, pop=pop, whoosh=whoosh, ding=ding, thud=thud, sparkle=sparkle, splash=splash, clank=clank, creak=creak)
GAIN = dict(rumble=.10, gush=.055, horn=.05, pop=.16, whoosh=.04, ding=.13, thud=.20, sparkle=.11, splash=.13, clank=.10, creak=.06)

voice = sys.argv[1]; cues = json.load(open(sys.argv[2])) if len(sys.argv) > 2 and os.path.exists(sys.argv[2]) else []
music = sys.argv[3] if len(sys.argv) > 3 and os.path.exists(sys.argv[3]) else None
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voice]))
bed = np.zeros(int((dur + 1) * SR)); last = {}
for t, name in sorted(cues):
    if name not in SFX or t - last.get(name, -9) < .35: continue   # never machine-gun the same sound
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
