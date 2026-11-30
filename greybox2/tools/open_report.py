#!/usr/bin/env python3
"""Opens a report saved with Report a problem (kits/reporter): writes its picture next to it and prints what happened.
    python3 tools/open_report.py path/to/game-report-....json"""
import base64, json, pathlib, sys
p = pathlib.Path(sys.argv[1])
R = json.loads(p.read_text())
if R.get('format') != 'greybox-report':
    sys.exit('not a greybox report')
if R.get('picture', '').startswith('data:image'):
    head, data = R['picture'].split(',', 1)
    ext = 'jpg' if 'jpeg' in head else 'png'
    out = p.with_suffix('.' + ext)
    out.write_bytes(base64.b64decode(data))
    print('picture:', out)
print('game:', R['game'], ' time:', R['time'], ' played:', R.get('playTime'), 's')
print('note:', R.get('note') or '(none)')
d = R.get('device', {})
print('device:', d.get('input'), d.get('screen'), 'fps', d.get('fps'))
print('hero:', json.dumps(R.get('hero')))
print('health:', R.get('health'), ' money:', R.get('money'), ' mission:', R.get('mission'))
for q in R.get('quests') or []:
    print('quest', q['id'], q['state'], ', '.join(g['text'] + ' ' + str(g['have']) + '/' + str(g['n']) for g in q['goals']))
ev = R.get('last20s', {}).get('events', [])
print('last events:')
for e in ev[-25:]:
    print('  %6.2f %s %s' % (e['t'], e['k'], json.dumps(e.get('d'))))
tr = R.get('last20s', {}).get('trail', [])
if tr:
    print('trail (t, x, y, z): first', tr[0], ' last', tr[-1], ' points', len(tr))
for e in R.get('errors', []):
    print('ERROR', e)
