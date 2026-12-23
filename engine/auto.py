#!/usr/bin/env python3
"""The routine steps of a Short in three commands, so Claude only does the story, the scene and the looking.

  python3 auto.py prep   work/<story> [--at 3.2,41] [--n 18]   build, hook check, sound mix, stills -> st_<story>.jpg + refcheck.jpg
  python3 auto.py job    work/<story>                          pack one file for the Mac's own renderer -> <story>.job.tar
  python3 auto.py finish work/<story> render.mp4 --title "..." add the sound, run the gate, host it and print the link

Nothing here lowers a check: finish runs the same gate.py, and publish.sh still refuses a video without a pass.
<story>/ needs build.sh (writes <story>.js + words.json), words.json and voice.mp3 (the exact take the words were timed on).
"""
import argparse, glob, json, os, re, shutil, subprocess, sys, tempfile, time
E = os.path.dirname(os.path.abspath(__file__)); os.chdir(E)
def sh(*a, env=None, show=False):
    r = subprocess.run(a, capture_output=True, text=True, env={**os.environ, **(env or {})}); out = (r.stdout + r.stderr).strip()
    if r.returncode or show: print(out[-3000:])
    if r.returncode: sys.exit(f'STOPPED at: {" ".join(a)[:160]}')
    return out
def setup():
    if not os.path.isdir('node_modules/three'): sh('npm', 'install', '--silent')
    if 'CHROME' not in os.environ and not os.path.exists('/usr/bin/google-chrome'):
        c = [p for p in glob.glob('/opt/pw-browsers/chromium*/**/chrome', recursive=True) + ['/opt/pw-browsers/chromium'] if os.path.isfile(p)]
        if c: os.environ['CHROME'] = c[0]
def words(d): return json.load(open(f'{d}/words.json'))
def end(d): return round(words(d)[-1]['e'] + .7, 1)
def build(d): sh('bash', f'{d}/build.sh')
def secs(f): return float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f))
def sound(d, n):   # mixes again only when the scene's sound cues changed (or there is no mix yet)
    sh('python3', 'shot.py', 'cues', env={'Q': f'src={n}'}); c = json.load(open('cues.json')); m = f'{d}/sound.m4a'
    if os.path.exists(m) and os.path.exists(f'{d}/cues.json') and json.load(open(f'{d}/cues.json')) == c: return
    v = next((f'{d}/{x}' for x in ('voice.mp3', 'voice_take.mp3') if os.path.exists(f'{d}/{x}')), None)   # voice.mp3 = the trimmed one that words.json was timed on
    if not v: sys.exit(f'STOPPED: no voice in {d} (voice.mp3)')
    if abs(secs(v) - words(d)[-1]['e']) > 1.5: sys.exit(f'STOPPED: {v} is {secs(v):.1f} s but the last word ends at {words(d)[-1]["e"]:.1f} s, so sound and captions would drift. Save the exact file words.json was timed on as {d}/voice.mp3')
    sh('python3', 'mix.py', v, 'cues.json'); shutil.copy('sound.m4a', m); shutil.copy('cues.json', f'{d}/cues.json')

def prep(a, d, n):
    build(d); sh('python3', 'check.py', f'{d}/words.json', show=True); sound(d, n)
    W = words(d); st = [W[0]] + [b for x, b in zip(W, W[1:]) if re.search(r'[.!?]["”]?$', x['w'])]; en = [x['s'] for x in st[1:]] + [W[-1]['e']]
    ts = [(x['s'] + e) / 2 for x, e in zip(st, en)]                      # the middle of every sentence
    if len(ts) > a.n: ts = [ts[round(i * (len(ts) - 1) / (a.n - 1))] for i in range(a.n)]
    ts = sorted({round(t, 2) for t in ts + [float(x) for x in a.at.split(',') if x]}); o = f'st_{n}'; shutil.rmtree(o, ignore_errors=True)
    out = sh('python3', 'shot.py', 'stills', *map(str, ts), env={'OUT': o, 'Q': f'src={n}'})
    if 'ERR' in out: sys.exit('STOPPED, the page has errors:\n' + out[-2000:])
    fs = sorted(glob.glob(f'{o}/*.jpg')); sh('python3', 'sheet.py', '6', *fs); os.replace('sheet.jpg', f'{o}.jpg'); sh('python3', 'refcheck.py', o)
    print(f'\nLOOK AT: {o}.jpg ({len(fs)} stills), refcheck.jpg, and {o}/ at full size for the bug hunt')

def job(a, d, n):
    build(d); sound(d, n); B = end(d); T = tempfile.mkdtemp(); X = '/tmp/shorts-bundle'
    if not os.path.isdir(f'{X}/node_modules/esbuild'): os.makedirs(X, exist_ok=True); sh('npm', 'install', '--silent', '--prefix', X, 'esbuild', 'mp4-muxer@5.1.3')
    r = open('tools/macrec.js').read(); u = 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.mjs'; k = 'vf.close();while(enc.encodeQueueSize>8)'
    assert u in r and k in r, 'tools/macrec.js changed: update auto.py job()'
    r = r.replace(u, f'{X}/node_modules/mp4-muxer/build/mp4-muxer.mjs').replace(k, 'vf.close();if(f%15===0)await window.PROG?.((f/fps-a)/(b-a));while(enc.encodeQueueSize>8)').replace("if(name){", "window.OUT=target.buffer;if(name){")
    if a.codec: r = r.replace("codec:'avc',", f"codec:'{a.codec}',").replace('avc1.640033', 'vp09.00.40.08')   # tests on Linux only
    open('_job_rec.js', 'w').write(r)
    try:
        for i, o in ((f'{n}.js', 'main.js'), ('_job_rec.js', 'rec.js')):
            sh(f'{X}/node_modules/.bin/esbuild', i, '--bundle', '--format=esm', '--minify', '--target=es2022', f'--outfile={T}/{o}')
    finally: os.remove('_job_rec.js')
    H = re.search(r'const H=`(.*?)`;', open('tools/macload.js').read(), re.S).group(1)
    H = re.sub(r'<base [^>]*>', '', H).replace('<head>', "<head><script>const say=(p,b)=>fetch('/'+p,{method:'POST',body:b});addEventListener('error',e=>say('error','page error: '+e.message));addEventListener('unhandledrejection',e=>say('error','page error: '+(e.reason?.stack||e.reason)));</script>")
    H = H.replace('</body>', '''<script type="module">
for(let i=0;i<480&&!(window.ready&&window.recReady);i++)await new Promise(r=>setTimeout(r,250));if(!window.ready)throw Error('the scene did not load in 2 minutes');
const t0=performance.now();window.PROG=u=>say('progress',Math.round(u*100)+'%% done, '+(u>.03?'about '+Math.ceil((performance.now()-t0)/u*(1-u)/6e4)+' min left':'starting'));
const o=VideoEncoder.prototype.configure;if(!(await VideoEncoder.isConfigSupported({codec:'%s',width:1080,height:1920,bitrate:14e6,framerate:30,hardwareAcceleration:'prefer-hardware'})).supported)VideoEncoder.prototype.configure=function(c){return o.call(this,{...c,hardwareAcceleration:'no-preference'})};
await record(0,%s,'',30,{audio:false});await say('save',window.OUT);</script></body>''' % ('vp09.00.40.08' if a.codec else 'avc1.640033', a.end or B))
    open(f'{T}/index.html', 'w').write(H)
    for f in ['words.json', 'Anton-Regular.ttf', 'Montserrat.ttf', 'stories/lottery-14.map.json'] + glob.glob(f'{d}/**/*.bin', recursive=True):   # every file a scene loads while running
        os.makedirs(os.path.dirname(f'{T}/{f}') or T, exist_ok=True); shutil.copy(f, f'{T}/{f}')
    out = os.path.abspath(f'{a.out or "."}/{n}.job.tar'); sh('tar', '-cf', out, '-C', T, '.'); shutil.rmtree(T)
    print(f'{out}  ({os.path.getsize(out)/1e6:.1f} MB, {a.end or B} s of video)\nPut it in the Mac folder ~/Movies/LaughedThenRight/queue. The result lands in ../done/{n}.mp4 with {n}.txt; progress is in queue/status.txt.')

def finish(a, d, n):
    f = f'{n}.final.mp4'
    sh('ffmpeg', '-v', 'error', '-y', '-i', a.mp4, '-i', f'{d}/sound.m4a', '-map', '0:v', '-map', '1:a', '-c', 'copy', '-t', str(end(d)), '-movflags', '+faststart', f + '.tmp.mp4')
    if os.path.exists(f) and open(f, 'rb').read() == open(f + '.tmp.mp4', 'rb').read(): os.remove(f + '.tmp.mp4')   # same video: keep it, so the review still matches
    else: os.replace(f + '.tmp.mp4', f)
    r = subprocess.run(['python3', 'gate.py', '--title', a.title, '--dir', d, f])
    if r.returncode: sys.exit(1)
    if a.host: print(sh('bash', 'publish.sh', 'up', f, n).splitlines()[-1])
    else: print(f'{f} passed. Add --host to host it for posting.')

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument('cmd', choices=['prep', 'job', 'finish']); p.add_argument('dir'); p.add_argument('mp4', nargs='?')
p.add_argument('--at', default=''); p.add_argument('--n', type=int, default=18); p.add_argument('--title', default=''); p.add_argument('--host', action='store_true'); p.add_argument('--out'); p.add_argument('--end', type=float); p.add_argument('--codec', help=argparse.SUPPRESS)
a = p.parse_args(); d = a.dir.rstrip('/'); d = os.path.relpath(d, E) if os.path.isabs(d) else d; n = os.path.basename(d); t = time.time()
if a.cmd == 'finish' and not (a.mp4 and a.title): p.error('finish needs the video and --title')
setup(); {'prep': prep, 'job': job, 'finish': finish}[a.cmd](a, d, n); print(f'({time.time()-t:.0f} s)')
