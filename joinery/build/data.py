#!/usr/bin/env python3
"""Writes joinery/data.json from the data file of each tradition. To add a tradition, add its module to the list."""
import json, os
import japanese, american
here = os.path.dirname(os.path.abspath(__file__))
models = {f[:-5] for f in os.listdir(os.path.join(here, '../models'))}
traditions = []; joints = []
for m in (japanese, american):
    t = m.TRADITION; traditions.append(t); joints += m.E
    print(f"{t['en']}:", len(m.E), 'entries;', sum(1 for x in m.E if x['model'] and 'shownIn' not in x), 'own model;', sum('shownIn' in x for x in m.E), 'shown in another;', sum(not x['model'] for x in m.E), 'text only;', sum('uncertain' in x for x in m.E), 'uncertain;', sum(len(x['sources']) < 2 for x in m.E), 'single source')
ids = [x['id'] for x in joints]; assert len(ids) == len(set(ids)), 'an id is used twice'
groups = [g['id'] for t in traditions for f in t['families'] for g in f['groups']]; assert len(groups) == len(set(groups)), 'a group id is used twice'
own = {x['model'] for x in joints if x['model']}
assert own == models, (own - models, models - own)
about = 'Wood joints. Text written from the listed sources. The shapes were built from written descriptions and tested by script (see build/report.json); they were not checked against measured drawings. Sizes are ours where a source gives none.'
json.dump(dict(about=about, traditions=traditions, joints=joints), open(os.path.join(here, '../data.json'), 'w'), ensure_ascii=False, indent=1)
