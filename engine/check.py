# Checks on the FINISHED file. usage: python3 check.py final.mp4   (exit code 1 = do not post)
import sys, subprocess, re, os, glob
f = sys.argv[1]; bad = []
def run(*a): return subprocess.run(a, capture_output=True, text=True)
p = run('ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,duration,width,height', '-of', 'csv=p=0', f).stdout.split()
vd = ad = 0
for l in p:
    c = l.split(',')
    if c[0] == 'video': vd = float(c[-1]); wh = c[1:3]
    if c[0] == 'audio': ad = float(c[-1])
print(f'video {vd:.1f}s  audio {ad:.1f}s  size {os.path.getsize(f)/1e6:.0f} MB')
if vd <= 60: bad.append(f'video is {vd:.1f}s: must be longer than 60 seconds')
if wh != ['1080', '1920']: bad.append(f'size is {wh}, not 1080x1920')
if abs(vd - ad) > 1.2: bad.append(f'audio and video lengths differ by {abs(vd-ad):.1f}s')
e = run('ffmpeg', '-i', f, '-vf', 'blackdetect=d=0.05:pix_th=0.08,freezedetect=n=0.002:d=1.5', '-af', 'ebur128=peak=true', '-f', 'null', '-').stderr
for m in re.finditer(r'black_start:([\d.]+)', e): bad.append(f'black frame at {m.group(1)}s')
for m in re.finditer(r'freeze_start: ([\d.]+)', e): bad.append(f'picture frozen for over 1.5s from {m.group(1)}s')
I = re.findall(r'I:\s+(-?[\d.]+) LUFS', e); P = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)
if I:
    print(f'loudness {I[-1]} LUFS  peak {P[-1] if P else "?"} dBFS')
    if not -18 <= float(I[-1]) <= -15: bad.append(f'loudness {I[-1]} LUFS is outside -18..-15')
    if P and float(P[-1]) > -0.1: bad.append('audio is clipping')
# review strips for the fresh-eyes look at the finished video: one frame a second, big enough to read
os.makedirs('review', exist_ok=True)
for g in glob.glob('review/r_*.jpg'): os.remove(g)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-vf', "fps=1,scale=432:-1,tile=5x2", 'review/r_%02d.jpg'])
print('review strips:', ' '.join(sorted(glob.glob('review/r_*.jpg'))))
print('FAIL:\n - ' + '\n - '.join(bad) if bad else 'ALL CHECKS PASSED'); sys.exit(1 if bad else 0)
