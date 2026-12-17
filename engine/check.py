# Checks on the FINISHED file. usage: python3 check.py final.mp4 [words.json]   (exit code 1 = do not post)
# python3 check.py words.json checks only the hook (run it right after aligning the voice, and on the Mac path where the mp4 stays on the Mac).
# Hook and pace checks come from the Dec 11 study: the train video (15.9 cuts a minute, crazy action held 8 s) got 34k YouTube / 35k Instagram views;
# the weaker Shorts ran 25-36 cuts a minute and lost 25-40% of viewers at 5-10 s, on the date/place line right after the hook.
# Dec 17 study of 100 viral Shorts/reels (shorts/viral-100 in the project files): speech starts at 0.06 s (median), frames are bright
# (median luma 101 vs 74 for the account's normal posts), 13 cuts a minute, only 13% give context before 8 s.
import sys, subprocess, re, os, glob, json
args = sys.argv[1:]; vids = [a for a in args if not a.endswith('.json')]; wj = [a for a in args if a.endswith('.json')]; bad = []
def run(*a): return subprocess.run(a, capture_output=True, text=True)
for f in vids:
    p = run('ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,duration,width,height', '-of', 'csv=p=0', f).stdout.split()
    vd = ad = 0; wh = None
    for l in p:
        c = l.split(',')
        if c[0] == 'video': vd = float(c[-1]); wh = c[1:3]
        if c[0] == 'audio': ad = float(c[-1])
    print(f'video {vd:.1f}s  audio {ad:.1f}s  size {os.path.getsize(f)/1e6:.0f} MB')
    if vd <= 60: bad.append(f'video is {vd:.1f}s: must be longer than 60 seconds')
    if wh != ['1080', '1920']: bad.append(f'size is {wh}, not 1080x1920')
    if abs(vd - ad) > 1.2: bad.append(f'audio and video lengths differ by {abs(vd-ad):.1f}s')
    e = run('ffmpeg', '-i', f, '-vf', 'blackdetect=d=0.05:pix_th=0.08,freezedetect=n=0.002:d=1', '-af', 'ebur128=peak=true', '-f', 'null', '-').stderr
    for m in re.finditer(r'black_start:([\d.]+)', e): bad.append(f'black frame at {m.group(1)}s')
    for m in re.finditer(r'freeze_start: ([\d.]+)', e): bad.append(f'picture frozen for over 1s from {m.group(1)}s')
    I = re.findall(r'I:\s+(-?[\d.]+) LUFS', e); P = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)
    if I:
        print(f'loudness {I[-1]} LUFS  peak {P[-1] if P else "?"} dBFS')
        if not -18 <= float(I[-1]) <= -15: bad.append(f'loudness {I[-1]} LUFS is outside -18..-15')
        if P and float(P[-1]) > -0.1: bad.append('audio is clipping')
    # pace and opening
    sc = run('ffmpeg', '-i', f, '-vf', "select='gt(scene,0.25)',showinfo", '-an', '-f', 'null', '-').stderr
    cuts = len(re.findall(r'pts_time:', sc)); cpm = cuts / vd * 60 if vd else 0
    print(f'cuts {cuts}  ({cpm:.1f} a minute; train 15.9)')
    if cpm > 20: bad.append(f'{cpm:.0f} cuts a minute is choppy: use longer gliding shots, at most 20 a minute (aim 10-16)')
    if 'freeze_start' in run('ffmpeg', '-t', '3', '-i', f, '-vf', 'freezedetect=n=0.002:d=0.6', '-an', '-f', 'null', '-').stderr:
        bad.append('the first 3 seconds hold a still frame: open on motion, the crazy action happening')
    Y = sorted(float(y) for y in re.findall(r'YAVG=([\d.]+)', run('ffmpeg', '-i', f, '-vf', 'fps=1,signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-an', '-f', 'null', '-').stderr))
    if Y:
        print(f'brightness {Y[len(Y)//2]:.0f} (median; viral 101, normal posts 74)')
        if Y[len(Y)//2] < 85: bad.append(f'picture is dark (median brightness {Y[len(Y)//2]:.0f}): viral Shorts sit near 100, so brighten the world and light the subject')
    # review strips for the fresh-eyes look at the finished video: one frame a second, big enough to read
    os.makedirs('review', exist_ok=True)
    for g in glob.glob('review/r_*.jpg'): os.remove(g)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-vf', "fps=1,scale=432:-1,tile=5x2", 'review/r_%02d.jpg'])
    print('review strips:', ' '.join(sorted(glob.glob('review/r_*.jpg'))))
for f in wj:   # the hook: crazy action first, held about 8 s, then the turn; context only after it
    W = json.load(open(f)); txt = lambda a, b: ' '.join(w['w'] for w in W if a <= w['s'] < b)
    early = txt(0, 8); low = early.lower(); print('first 8 s:', early)
    if W and W[0]['s'] > 0.5: bad.append(f'hook: the first word starts at {W[0]["s"]:.1f}s; viral Shorts talk from the first frame (median 0.06 s), so cut the silence')
    print(f'pace {len(W) / max(W[-1]["e"] if "e" in W[-1] else W[-1]["s"], 1):.2f} words a second (viral median 2.96)')
    for pat, why in [(r"\b(1[0-9]{3}|20[0-9]{2})s?\b", 'a year'), (r"\bcentur", 'a century'), (r"\byou see\b", '"You see"'),
                     (r"\bback in\b|\bin the year\b|\bonce upon\b|\blong ago\b", 'a back-in-time opener')]:
        m = re.search(pat, low)
        if m: bad.append(f'hook: {why} ("{m.group(0)}") before 8 s; viewers swipe on context here. Show the crazy action first, context after the turn')
    for m in re.finditer(r"(?:^|[.!?] )In ([A-Z][a-z]+)", early):
        bad.append(f'hook: a sentence opens with a place ("In {m.group(1)}") before 8 s; move it after the turn')
    if not re.search(r"\b(but|yet|on purpose|instead|except)\b", txt(0, 12).lower()):
        bad.append('hook: no turn ("but", "on purpose", "yet") in the first 12 s: the hook needs its "but he did it on purpose" moment')
if not args: sys.exit('usage: python3 check.py final.mp4 [words.json]')
print('FAIL:\n - ' + '\n - '.join(bad) if bad else 'ALL CHECKS PASSED'); sys.exit(1 if bad else 0)
