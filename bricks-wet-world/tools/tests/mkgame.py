import re,sys
n=sys.argv[1];s=open(f'/tmp/claude-0/s/082809106407/scratchpad/work{n}.html').read()
m=max(re.findall(r'<script type="module">(.*?)</script>',s,re.S),key=len);open('/tmp/claude-0/s/082809106407/scratchpad/mod_check.mjs','w').write(m)
exp="\nwindow.__bww.scene=scene;window.__bww.world=world;window.__bww.THREE=THREE;window.__bww.renderer=renderer;window.__bww.CG=CG;window.__bww.LIFE=LIFE;window.__bww.lifeInit=lifeInit;window.__bww.YUKON=YUKON;window.__bww.TRAF=TRAF;window.__bww.BLDS=BLDS;window.__bww.CASHI=CASHI;window.__bww.cashSync=cashSync;"
k='\ngfxApply();\nCG.on=true;\n';assert s.count(k)==1
open(f'/tmp/claude-0/s/082809106407/scratchpad/bots/game{n}.html','w').write(s.replace(k,k+exp))
