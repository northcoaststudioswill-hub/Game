# needs.py <game folder>: every file reachable from index.html (scripts, styles, imports, dynamic imports), as a publish list
import os,re,sys,json
R=os.path.abspath(sys.argv[1]);seen=set();miss=set();q=['index.html']+[os.path.join(d,f) for d in('js','src') if os.path.isdir(os.path.join(R,d)) for f in sorted(os.listdir(os.path.join(R,d))) if f.endswith('.js')]
while q:
    f=os.path.normpath(q.pop())
    if f in seen:continue
    p=os.path.join(R,f)
    if not os.path.exists(p):miss.add(f);continue
    seen.add(f)
    if f.endswith('three.module.min.js'):continue
    t=open(p,encoding='utf8',errors='ignore').read();d=os.path.dirname(f)
    if f.endswith('.html'):
        for m in re.findall(r'(?:src|href)="(?!https?:|data:|#)([^"]+)"',t)+re.findall(r'"three":\s*"([^"]+)"',t):q.append(m.split('?')[0])
    if f.endswith(('.js','.html')):
        for m in re.findall(r'''(?:from|import)\s*\(?\s*['"`](\.{1,2}/[^'"`$]+)['"`]''',t):q.append(os.path.join(d,m))
        for m in re.findall(r'''import\(\s*`(\.{1,2}/)\$\{''',t):print('DYNAMIC template import in',f,file=sys.stderr)
print(' '.join(sorted(seen)));print('missing',sorted(miss),'count',len(seen),file=sys.stderr)
