# THE STONE (Knox): hold in the air and he falls twice as fast; ground that falls away takes him and gives more, rising ground floors him. The law is in foot.js already, asleep. This wakes it from the second fire on and puts in its sign: his fire flares and a thread runs down from him (gold.js).
# python3 next/stone/put.py <folder of the game>      Stops without writing if a line has moved. Then: SEED=0 GOLD=1 NODE=1 node next/stone/count.mjs good 900, and node next/stone/look.mjs out.jpg
import sys, os, shutil
R = sys.argv[1] + '/game/src/'; here = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: open(R + f).read()
JOBS = [('main.js', "'answer', ", "'answer', 'gold', "), ('answer.js', "gold.visible = gu.a.value > .02;", "gold.visible = false; /* the sign is on him now, gold.js */"),
  ('foot.js', "stone ? (lie < P.falls ? 1 : 0)", "stone ? (lie < P.falls + .07 ? 1 : 0)"),   # what the sign showed gold must not turn into a stumble by a hair
  ('beacon.js', "const AWAKE = !!G.params?.has('stone')", "const AWAKE = true")]
if os.path.exists(R + 'gold.js'): sys.exit('gold.js is there already')
bad = [(f, rd(f).count(a)) for f, a, b in JOBS if rd(f).count(a) != 1]
if bad: sys.exit('a line has moved: %s' % bad)
for f, a, b in JOBS:
    s = rd(f).replace(a, b); open(R + f, 'w').write(s)
shutil.copy(here + '/gold.js', R + 'gold.js'); print('in')
