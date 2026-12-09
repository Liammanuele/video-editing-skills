#!/usr/bin/env python3
"""Print the tightened word timeline per line, to pick keytimes (stamps, bubbles, pokeball...).
usage: words.py <project_dir>      (Thai whisper tokens are sub-word pieces: read them joined, with the time of each piece)"""
import json, os, sys
d = sys.argv[1]; L = json.load(open(os.path.join(d, 'lines_tight.json')))['lines']; W = json.load(open(os.path.join(d, 'words_tight.json')))
for i, l in enumerate(L):
    print(f"L{i} {l['start']:.2f}-{l['end']:.2f} {l['text']}")
    print('    ' + ' '.join(f"{w['word'].strip()}@{w['start']:.2f}" for w in W if l['start'] - .05 <= w['start'] < l['end']))
