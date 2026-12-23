#!/usr/bin/env python3
"""The Short archive: what got better, what still needs work. Needs only python3 + ffmpeg.

  python3 history.py add final.mp4 --slug engine-left-running --title "..." [--date 2026-12-23] [--review work/x/review.json]
                                   [--youtube ID] [--keys 5.6,15.5,...] [--better "..."] [--fix "..."] [--gold]
  python3 history.py stats <slug> --views 1234 [--watched 71]     real YouTube numbers, added later
  python3 history.py board                                        rebuild history/HISTORY.md and history/compare.jpg

history/<slug>/ holds card.json, strip.jpg (12 evenly spaced frames) and key_*.jpg (full-size key frames; pick the best with --keys 5.6,15.5). The mp4 itself is never committed: it is kept on the
user's Mac in Downloads/Shorts Archive. compare.jpg stacks the gold video on top of the newest videos. The --gold video is the bar.
"""
import argparse, json, os, re, subprocess, sys, tempfile, time
H = os.environ.get('HIST') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'history')
def run(*a): r = subprocess.run(a, capture_output=True, text=True); return r.stdout + r.stderr
def cards():
    c = [json.load(open(f'{H}/{d}/card.json')) for d in os.listdir(H) if os.path.exists(f'{H}/{d}/card.json')]
    return sorted(c, key=lambda x: (x['date'], x['slug']))
def save(c): os.makedirs(f"{H}/{c['slug']}", exist_ok=True); json.dump(c, open(f"{H}/{c['slug']}/card.json", 'w'), indent=1, ensure_ascii=False)
def measure(f):
    D = float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f))
    s = run('ffmpeg', '-i', f, '-an', '-vf', "scale=270:-2,fps=2,signalstats,metadata=print:file=-", '-f', 'null', '-')
    avg = lambda k: (lambda v: sum(v) / len(v))([float(x) for x in re.findall(k + r'=([\d.]+)', s)])
    n = len(re.findall('pts_time', run('ffmpeg', '-i', f, '-an', '-vf', "scale=270:-2,select='gt(scene,0.25)',showinfo", '-f', 'null', '-')))
    L = re.findall(r'I:\s+(-[\d.]+) LUFS', run('ffmpeg', '-i', f, '-vn', '-af', 'ebur128', '-f', 'null', '-'))
    return dict(seconds=round(D, 1), brightness=round(avg('YAVG')), colour=round(avg('SATAVG')), cuts_per_min=round(n / D * 60, 1), loudness=float(L[-1]) if L else None)
def strip(f, out, D):
    with tempfile.TemporaryDirectory() as T:
        for i in range(12): run('ffmpeg', '-v', 'error', '-ss', f'{D * (i + .5) / 12:.2f}', '-i', f, '-frames:v', '1', '-vf', 'scale=200:356', '-q:v', '3', f'{T}/{i:02d}.jpg')
        run('ffmpeg', '-v', 'error', '-y', '-framerate', '1', '-i', f'{T}/%02d.jpg', '-vf', 'tile=12x1', '-frames:v', '1', '-q:v', '4', out)
def keys(f, d, D, ts):
    for o in os.listdir(d):
        if o.startswith('key_'): os.remove(f'{d}/{o}')
    for t in ts or [D * (i + .5) / 8 for i in range(8)]: run('ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', f, '-frames:v', '1', '-q:v', '3', f'{d}/key_{t:05.1f}.jpg')
def board():
    C = cards(); g = next((c for c in C if c.get('gold')), None); K = ['story', 'match', 'polish', 'hook', 'train_look']
    o = ['# Short archive', '', f'The bar every new video must reach: **{g["title"]}**.' if g else '', '', 'Reviewer scores are out of 10. "-" means never measured. Views are real YouTube numbers on the day shown.', '',
         '| Date | Video | Story | Match | Polish | Hook | Look | Brightness | Colour | Cuts/min | Views | Watched |', '|' + '---|' * 12]
    for c in reversed(C):
        s, m = c.get('scores') or {}, c['measured']; v = f"{c['views']:,} ({c['views_on']})" if c.get('views') is not None else '-'
        o.append(f"| {c['date']} | {'**' + c['title'] + '** (the bar)' if c.get('gold') else c['title']} | " + ' | '.join(str(s.get(k, '-')) for k in K) + f" | {m['brightness']} | {m['colour']} | {m['cuts_per_min']} | {v} | {str(c['watched']) + '%' if c.get('watched') else '-'} |")
    o += ['', '## What got better, what to fix next', '']
    for c in reversed(C):
        if c.get('better') or c.get('fix'): o += [f"**{c['title']}**", ''] + ([f"- Better: {c['better']}"] if c.get('better') else []) + ([f"- Fix next: {c['fix']}"] if c.get('fix') else []) + ['']
    open(f'{H}/HISTORY.md', 'w').write('\n'.join(o) + '\n')
    R = ([g] if g else []) + [c for c in reversed(C) if c is not g][:7]; a = []
    for c in R: a += ['-i', f"{H}/{c['slug']}/strip.jpg"]
    run('ffmpeg', '-v', 'error', '-y', *a, *(['-filter_complex', f'vstack={len(R)}'] if len(R) > 1 else []), '-q:v', '4', f'{H}/compare.jpg')
    print('history/compare.jpg, top to bottom:', ' > '.join(c['title'] for c in R))
if __name__ == '__main__':
    P = argparse.ArgumentParser(); S = P.add_subparsers(dest='c', required=True)
    A = S.add_parser('add'); A.add_argument('mp4')
    for k in ('slug', 'title'): A.add_argument('--' + k, required=True)
    for k in ('review', 'youtube', 'better', 'fix', 'keys'): A.add_argument('--' + k)
    A.add_argument('--date', default=time.strftime('%Y-%m-%d')); A.add_argument('--gold', action='store_true')
    T = S.add_parser('stats'); T.add_argument('slug'); T.add_argument('--views', type=int, required=True); T.add_argument('--watched', type=float)
    S.add_parser('board'); a = P.parse_args(); os.makedirs(H, exist_ok=True)
    if a.c == 'add':
        m = measure(a.mp4); c = dict(slug=a.slug, title=a.title, date=a.date, measured=m)
        for k in ('youtube', 'better', 'fix'):
            if getattr(a, k): c[k] = getattr(a, k)
        if a.review: r = json.load(open(a.review)); c['scores'] = r['scores']; c['bugs'] = r.get('bugs', [])
        if a.gold:
            for o in cards():
                if o.pop('gold', None): save(o)
            c['gold'] = True
        save(c); strip(a.mp4, f'{H}/{a.slug}/strip.jpg', m['seconds']); keys(a.mp4, f'{H}/{a.slug}', m['seconds'], [float(x) for x in a.keys.split(',')] if a.keys else None)
    if a.c == 'stats':
        c = json.load(open(f'{H}/{a.slug}/card.json')); c.update(views=a.views, views_on=time.strftime('%Y-%m-%d'))
        if a.watched: c['watched'] = a.watched
        save(c)
    board()
