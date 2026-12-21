"""Reads .local/variants/src.json, writes .local/variants/translated.json with pseudocode + java/cpp/c candidates per question."""
import json, re, sys, collections
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from pseudo import render, Unsupported
from lower import lower
base = __file__.rsplit('/src/', 1)[0] + '/.local/variants/'
d = json.load(open(base + 'src.json')); out = {}; why = collections.Counter()
for x in d:
    m = re.search(r"```python\n(.*?)\n```", x['description'], re.S)
    if not m: continue
    r = {'code': m.group(1)}
    try: r['pseudo'] = render(m.group(1))
    except Unsupported as u: why['pseudo ' + str(u)] += 1
    for lang in ('java', 'cpp', 'c'):
        try: r[lang] = lower(m.group(1), lang)
        except Unsupported as u: pass
        except Exception as u: why[f'{lang} EXC {u!r}'[:70]] += 1
    out[x['masterQuestionId']] = r
json.dump(out, open(base + 'translated.json', 'w'))
print(len(out), {k: sum(1 for v in out.values() if v.get(k)) for k in ('pseudo', 'java', 'cpp', 'c')}, dict(why))
