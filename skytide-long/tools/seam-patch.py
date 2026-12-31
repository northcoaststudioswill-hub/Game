# python3 tools/seam-patch.py <folder with game/>   Puts G.seam (world/seam.js, already in the tree, nobody calls it yet) into world/index.js, chars/story.js, ui/index.js, by single replacements; stops if a line has moved. TRIED ON A COPY: node --check only, NOT played, NOT filmed. (Moss)
import sys
R=sys.argv[1]+'/game/src/'; ok=True
def ed(p,L):
    s=open(R+p).read()
    for a,b in L:
        if b in s: print(p,'has it'); continue
        if s.count(a)!=1: print('MOVED',p,a[:70],s.count(a)); sys.exit(1)
        s=s.replace(a,b)
    open(R+p,'w').write(s)
ed('world/index.js',[("import { createGoal } from './goal.js';","import { createGoal } from './goal.js';\nimport createSeam from './seam.js';"),("  const pearls = createPearls(G);","  G.seam = createSeam(G); const pearls = createPearls(G);"),("frame(dt, real) { pearls.frame(dt);","frame(dt, real) { G.seam.painted(); pearls.frame(dt);")])
ed('chars/story.js',[("L.fish.dispose(); L.junk.dispose(); L.veil.remove();","L.fish.dispose(); L.junk.dispose(); if (L.kind === 'prologue') G.seam?.cover(420); /* dark until the next scene has really been painted (Moss) */ L.veil.remove();")])
ed('ui/index.js',[("if (!set.seenPrologue && G.ride?.open) await G.ride.open(); el.hud.style.visibility = 'hidden'; await G.chars.prologue();","if (!set.seenPrologue && G.ride?.open) { await G.seam?.close(260); const r = G.ride.open(); G.seam?.cover(420); await r; await G.seam?.close(280); } el.hud.style.visibility = 'hidden'; const pr = G.chars.prologue(); G.seam?.cover(200); await pr;")])
