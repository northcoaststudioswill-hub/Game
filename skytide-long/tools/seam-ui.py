import sys
p=sys.argv[1]+'/game/src/ui/index.js'; s=open(p).read()
L=[("if (!set.seenPrologue && G.ride?.open) await G.ride.open(); el.hud.style.visibility = 'hidden'; await G.chars.prologue();","if (!set.seenPrologue && G.ride?.open) { await G.seam?.close(260); const r = G.ride.open(); G.seam?.cover(420); await r; await G.seam?.close(280); } el.hud.style.visibility = 'hidden'; const pr = G.chars.prologue(); G.seam?.cover(200); await pr;"),
("el.told = true; try { await G.chars.epilogue(); }","el.told = true; try { await G.seam?.close(420); const ep = G.chars.epilogue(); G.seam?.cover(700); await ep; }")]
for a,b in L:
    if b in s: print('has it'); continue
    if s.count(a)!=1: print('MOVED',a[:60],s.count(a)); sys.exit(1)
    s=s.replace(a,b)
open(p,'w').write(s); print('ok')
