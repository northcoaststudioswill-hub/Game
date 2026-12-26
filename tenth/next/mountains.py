# three mountains: python3 mountains.py <folder with game/>   goes on top of the high line; stops if a line has moved (Dov)
import sys
R=sys.argv[1]+'/game/src/'
def ed(p,L):
    s=open(R+p).read()
    for a,b in L:
        if s.count(a)!=1: print('MOVED',p,a[:70],s.count(a)); sys.exit(1)
        s=s.replace(a,b)
    open(R+p,'w').write(s); print(p,'ok')
open(R+'mountains.js','w').write('''// THREE MOUNTAINS, one law (Dov). hill.js reads one line of this table at the start; another mountain is a new start of the page. The first line is the mountain we began with, to the last digit.
// seed · v, u how far the valley swings, slow and fast · e half its floor · s, t, w how its flanks begin, how high they are at 90 m, how steep they go on · a, wl the long waves (height, length) · b, ws the short ones · sn snow comes down by so many metres · st from where on there is stone (.9 hardly any, .4 half of it)
export const MOUNTAINS = [
  { id: 0, name: 'The Red Mountain', seed: 0, v: 260, u: 60, e: 26, s: .0042, t: 17.2, w: .42, a: 12, wl: 37, b: 4.4, ws: 19, sn: 0, st: .66 },
  { id: 1, name: 'The White Mountain', seed: 4, v: 330, u: 40, e: 32, s: .0036, t: 12.1, w: .36, a: 14.5, wl: 47, b: 3.4, ws: 23, sn: -21, st: .78 },
  { id: 2, name: 'The Black Mountain', seed: 3, v: 300, u: 112, e: 17, s: .0075, t: 40, w: .62, a: 10, wl: 31, b: 5, ws: 17, sn: 15, st: .44 },
];
const pick = () => { try { const q = new URLSearchParams(location.search).get('m'); if (q !== null) return +q; } catch { } try { if (!/[?&]test/.test(location.search)) return JSON.parse(localStorage.lightfoot || '{}').m; } catch { } return 0; };
export const M = MOUNTAINS[pick() | 0] || MOUNTAINS[0];
''')
ed('hill.js',[("const h2 =","import { M } from './mountains.js';\nexport { M };\nconst SEED = Math.imul(M.seed, 1597334677), h2 ="),
 ("^ Math.imul(z | 0, 668265263);","^ Math.imul(z | 0, 668265263) ^ SEED;"),
 ("- .5) * 260 +","- .5) * M.v +"),("21) - .5) * 60;","21) - .5) * M.u;"),
 ("bank = a < 26 ? 0 : a < 90 ? (a - 26) ** 2 * .0042 : 17.2 + (a - 90) * (.42 +","bank = a < M.e ? 0 : a < 90 ? (a - M.e) ** 2 * M.s : M.t + (a - 90) * (M.w +"),
 ("z / 37) - .5) * 12 +","z / M.wl) - .5) * M.a +"),("z / 19 + 4) - .5) * 4.4)","z / M.ws + 4) - .5) * M.b)"),
 ("return 13 + w * 8 -","return 13 + M.sn + w * 8 -"),("if (w > .66) return 'stone'","if (w > M.st) return 'stone'")])
ed('ground.js',[("import { height, noise, fall, valley, snowline } from './hill.js';","import { height, noise, fall, valley, snowline, M } from './hill.js';"),("vec4(p.y - 417. - (","vec4(p.y - ${(417 + M.sn).toFixed(1)} - ("),("w - .66, x","w - M.st, x")])
