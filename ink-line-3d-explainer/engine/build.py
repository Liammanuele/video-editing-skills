# Build a renderable page: engine/template.html + WORK/scenes.js -> WORK/index.html (+ libs, fonts, map, renderer)
# python3 build.py WORK
import sys, os, re, shutil
ENG = os.path.dirname(os.path.abspath(__file__)); WORK = os.path.abspath(sys.argv[1])
tpl = open(os.path.join(ENG, 'template.html'), encoding='utf-8').read()
sc = open(os.path.join(WORK, 'scenes.js'), encoding='utf-8').read()
assert '//__SCENES__' in tpl
if not os.path.exists(os.path.join(WORK, 'lines.js')):
    sys.exit('missing WORK/lines.js: run align.py first')
open(os.path.join(WORK, 'index.html'), 'w', encoding='utf-8').write(tpl.replace('//__SCENES__', sc))
for d in ('lib', 'fonts'):
    shutil.copytree(os.path.join(ENG, d), os.path.join(WORK, d), dirs_exist_ok=True)
for f in ('land.js', 'render.js'):
    shutil.copy(os.path.join(ENG, f), os.path.join(WORK, f))
n = len(re.findall(r'^scene\(', sc, re.M)); print('built', os.path.join(WORK, 'index.html'), f'({n} scenes)')
