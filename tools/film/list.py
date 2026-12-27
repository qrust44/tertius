"""python3 list.py: writes the names of all films and press photographs into sw.js."""
import os, re, json
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
L = [f'{d}/{f}' for d in ('img/films', 'img/press', 'img/nights') for f in sorted(os.listdir(d))]
s = open('sw.js').read(); s = re.sub(r'FILMS = \[.*?\];', lambda m: 'FILMS = ' + json.dumps(L) + ';', s); open('sw.js', 'w').write(s); print(len(L), sum(os.path.getsize(f) for f in L) // 1024, 'KB')
