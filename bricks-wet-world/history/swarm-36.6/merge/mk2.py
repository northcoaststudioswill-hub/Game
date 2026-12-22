import subprocess,re,sys,os
D='/tmp/claude-0/s/082809106407/scratchpad/det/';cur=D+'base.html'
for i,p in enumerate(['cellar/patch.py','lanes3.py','doors/patch.py','homes/patch.py','main/patch.py','island/patch.py','country/patch.py']):
    out=D+f'merge2/s{i}.html';subprocess.run([sys.executable,D+p,cur,out],check=True,cwd=os.path.dirname(D+p));print(p,os.path.getsize(out));cur=out
s=open(cur,encoding='utf-8').read()
for a,b in[("BUILD 36.5 · BACK DOWN THE CELLAR","BUILD 36.6 · WHO LIVES HERE"),("BUILD='36.5'","BUILD='36.6'")]:
    assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
open(D+'merge2/work.html','w',encoding='utf-8').write(s)
m=max(re.findall(r'<script type="module">(.*?)</script>',s,re.S),key=len);open(D+'merge2/mod.mjs','w').write(m);subprocess.run(['node','--check',D+'merge2/mod.mjs'],check=True)
g=open(D+'game_base.html').read();line=[l for l in g.split('\n') if l.startswith('window.__bww.scene=scene;')][0]
k='\ngfxApply();\nCG.on=true;\n';assert s.count(k)==1
open(D+'merge2/game.html','w').write(s.replace(k,k+line+'window.__bww.CLK=CLK;window.__bww.insideEnter=insideEnter;window.__bww.insExit=insExit;\n'))
print('ok',len(s.encode()))
