# After a fall, or put somewhere with a wall behind him: the lens settles BEFORE the first picture, not in it (Cleo, for Juno). python3 -I snap.py <game/src>
import sys; f = sys.argv[1] + '/player/camera.js'; t = open(f).read()
def r(a, b):
    global t
    assert t.count(a) == 1, ('has moved', t.count(a), a[:80]); t = t.replace(a, b)
r("fw = 0; pk = 0; cam.frame(0, 1 / 60); },", "fw = 0; pk = 0; cam.frame(0, 1 / 60); settle(); },")
r("  const cinema = createCinema(G);", """  // Put somewhere (after a fall, at a post) with a wall behind him: the lens used to climb over his head and round to the free side IN the first pictures, up to 167 degrees in one, at five bell posts after every death. It still goes exactly there, but before the first picture. Without a wall behind him nothing happens here (Cleo)
  function settle() { const ok = () => (G.game.state === 'playing' || G.game.state === 'dead') && !cinema.kind && !G.ride?.on && !G.tide?.on && !foc; if (!ok()) return; for (let i = 0; i < 3; i++) if (armHit(yaw, pitch + i * .14) >= .97) return; for (let i = 0; i < 60 && ok(); i++) cam.frame(0, 1 / 60); idle = 9; }
  const cinema = createCinema(G);""")
open(f, 'w').write(t)
