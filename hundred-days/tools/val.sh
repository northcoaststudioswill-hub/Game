#!/bin/sh
# run the validator headlessly for the given character keys, print a compact table
O=/tmp/claude-0/s/294831860602/scratchpad/val.txt
/home/user/Game/hundred-days/tools/v.sh "" val '[["eval","window.__t0=performance.now(); __api.runValidation(\"'"${1:-ilse,brann,casimir}"'\".split(\",\")); 0"],["waitFor","window.__validationDone===true"],["eval","JSON.stringify({ms:performance.now()-__t0, rows: __validation.map(c=>({n:c.name, r:c.rows.map(r=>[r.clip,r.status,+(r.worst*1000).toFixed(1),r.worstKind,r.detail,+r.worstT.toFixed(2)])}))})"]]' > $O
python3 - $O <<'PY'
import json,sys
t=open(sys.argv[1]).read()
j=[l for l in t.split('\n') if l.startswith('=> {')][0][3:]
d=json.loads(j)
print('ms',round(d['ms']))
for c in d['rows']:
  cnt={'pass':0,'warn':0,'fail':0}
  for r in c['r']: cnt[r[1]]+=1
  print(c['n'],cnt)
  for r in c['r']:
    if r[1]!='pass': print('   %-10s %-4s %6.1f %-6s %-40s t=%s'%(r[0],r[1],r[2],r[3],r[4],r[5]))
PY
