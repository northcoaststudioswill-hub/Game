# from one mountain to the next without a new start of the page: python3 travel.py <folder>  after mountains.py and mountains-ui.py (Dov). Stops if a line has moved.
import sys,re
R=sys.argv[1]+'/game/src/'
def ed(p,L):
    s=open(R+p).read()
    for a,b in L:
        if s.count(a)!=1: print('MOVED',p,a[:70],s.count(a)); sys.exit(1)
        s=s.replace(a,b)
    open(R+p,'w').write(s); print(p,'ok')
LAND=r'''ed('mountains.js',[("export const M = MOUNTAINS[pick() | 0] || MOUNTAINS[0];","export const M = { ...(MOUNTAINS[pick() | 0] || MOUNTAINS[0]) }, choose = id => Object.assign(M, MOUNTAINS[id] || MOUNTAINS[0]);")])
ed('hill.js',[("import { M } from './mountains.js';","import { M, choose } from './mountains.js';"),
 ("const SEED = Math.imul(M.seed, 1597334677), h2 =","let SEED = Math.imul(M.seed, 1597334677); const h2 ="),
 ("SUMMITS = Array.from({ length: 9 }, (_, i) => {","SUMMITS = []; const nine = () => Array.from({ length: 9 }, (_, i) => {"),
 ("for (const s of SUMMITS) s.y = bare(s.x, s.z);",""),
 ("export const HIGH = ways(SUMMITS, valley, bare), height =","export let HIGH = null; const lay = () => { SUMMITS.splice(0, 9, ...nine()); for (const s of SUMMITS) s.y = bare(s.x, s.z); HIGH = ways(SUMMITS, valley, bare); }; lay();\n// another mountain in the same place: everything that has built something on the old one hears 'mountain' afterwards\nexport const raise = id => { choose(id); SEED = Math.imul(M.seed, 1597334677); lay(); };\nexport const height =")])
s=open(R+'ground.js').read(); s=s.replace("${(417 + M.sn).toFixed(1)}","(417. + uSn)"); s=s.replace("uniform vec3 uL; uniform vec3 uHand;","uniform float uSn; uniform vec3 uL; uniform vec3 uHand;",1); a="uSky: {"; assert s.count(a)==1; s=s.replace(a,"uSn: { value: M.sn }, "+a)
a="const way = wayside(G, mat); return {"; assert s.count(a)==1; s=s.replace(a,"const way = wayside(G, mat); G.events.on('mountain', () => { U.uSn.value = M.sn; for (const m of tiles.values()) { G.scene.remove(m); m.geometry.dispose(); } tiles.clear(); way.again(); if (wayMat) for (const p of way.list) p.m.material = wayMat; }); return {"); open(R+'ground.js','w').write(s); print('ground.js ok')
ed('wayside.js',[("list = PLACES.map((f, i) => ({ f, a: i ? SUMMITS[i - 1].z - 34 : -8, b: SUMMITS[i].z + 26, m: null }));","span = i => ({ a: i ? SUMMITS[i - 1].z - 34 : -8, b: SUMMITS[i].z + 26 }), list = PLACES.map((f, i) => ({ f, ...span(i), m: null }));"),
 ("return { list, ready()","return { list, again() { list.forEach((p, i) => { if (p.m) { G.scene.remove(p.m); p.m.geometry.dispose(); } Object.assign(p, span(i)); put(p); }); }, ready()")])
ed('beacon.js',[("  function go(n, powers) {","  G.events.on('mountain', () => { for (const b of L) if (b.mesh) G.scene.remove(b.mesh); L.length = 0; lit = 0; });\n  function go(n, powers) {")])
s=open(R+'dawn.js').read(); i=s.index("const X0 = valley(SHORE) - 200,"); s=s.replace("const X0 = valley(SHORE) - 200, Z0","let X0 = valley(SHORE) - 200; const Z0",1)
a="for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) W[j * NX + i] ="; assert s.count(a)==1; k=s.index(a); e=s.index("; const deep",k); s=s[:k]+"read = () => { X0 = valley(SHORE) - 200; "+s[k:e]+"; }; read(); const deep"+s[e+len("; const deep"):]
a="W = new Uint16Array(NX * NZ); read"; assert s.count(a)==1; s=s.replace(a,"W = new Uint16Array(NX * NZ), read"); a="deep.needsUpdate = true;"; assert s.count(a)==1; s=s.replace(a,"deep.needsUpdate = true; const uX = { value: X0 }; G.events.on('mountain', () => { read(); uX.value = X0; deep.needsUpdate = true; });")
s=s.replace("uD: { value: deep }","uD: { value: deep }, uX",1).replace("uniform sampler2D uD;","uniform sampler2D uD; uniform float uX;",1); n=s.count("${X0"); s=re.sub(r"\$\{X0[^}]*\}","uX",s); print('dawn.js ok',n); open(R+'dawn.js','w').write(s)
'''
UI=r'''s=open(R+'ui.js').read(); i=s.index("travel = id =>"); j=s.index(", next = MOUNTAINS["); s=s[:i]+"travel = id => { mem.m = id; keep(); black.style.opacity = 1; setTimeout(() => { raise(id); G.events.emit('mountain', { id }); me = mem.own[id] ??= {}; next = MOUNTAINS[(id + 1) % MOUNTAINS.length]; btn[3].textContent = next.name; off(en, true); G.fire?.clear?.(); fresh(); whole = !(me.lit > 0); home(me.lit || 0); begun = false; ti.lastChild.textContent = M.name; off(ti, false); pause(false); black.style.opacity = 0; }, G.TEST ? 0 : 450); }"+s[j:]
s=s.replace("const me = mem.own[M.id] ??= {}, travel","let me = mem.own[M.id] ??= {}; const travel",1).replace(", next = MOUNTAINS[(M.id + 1) % MOUNTAINS.length];","; let next = MOUNTAINS[(M.id + 1) % MOUNTAINS.length]; const black = document.createElement('div'); black.style.cssText = 'inset:0;background:#05070f;opacity:0;transition:opacity .4s;z-index:9;pointer-events:none';",1)
s=s.replace("+ (M.id ? `<p>${M.name}</p>` : '')","+ `<p>${M.name}</p>`",1).replace("import { M, MOUNTAINS } from './mountains.js';","import { M, MOUNTAINS } from './mountains.js';\nimport { raise } from './hill.js';",1)
for a,b in [("  const again = () =>","  const fresh = () => { clock = top = runs = 0; jump = null; };\n  const again = () =>"),("z-index:9;pointer-events:none';","z-index:9;pointer-events:none'; R.append(black);")]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(R+'ui.js','w').write(s); print('ui.js ok')

'''
W=sys.argv[2] if len(sys.argv)>2 else 'all'   # 'land' = everything but the screens, 'ui' = only the screens
if W!='ui':
  exec(LAND)
if W!='land':
  exec(UI)
