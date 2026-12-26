# THE LENS IN THE HERMIT'S FIGHT, CALM (Cleo). python3 -I calm.py <game/src>   stops if a line has moved. Only while there is a boss; nothing else of the lens is touched.
import sys; f = sys.argv[1] + '/player/camera.js'; t = open(f).read()
def r(a, b):
    global t
    assert t.count(a) == 1, ('has moved', t.count(a), a[:80]); t = t.replace(a, b)
r("  const cinema = createCinema(G);", """  // The fight with the Hermit: he and his pillars push the lens over Tolly's head and down on the other side, and there the picture whirled round by up to 90 degrees from one frame to the next, every four seconds (counted, tools/cleo-turn.mjs).
  // So in this fight alone the lens goes ROUND him: a way in angles, never over the top, at most 3 degrees a frame; his own stick is as quick as ever.
  const S = { on: false, h: 0, v: 0, r: 9 }, sd = V();
  function around(org, at, look, real, man) {
    sd.copy(at).sub(org); const r = Math.max(.5, sd.length()), h = Math.atan2(-sd.x, -sd.z), v = clamp(Math.asin(clamp(sd.y / r, -1, 1)), -.12, 1.0); if (!S.on || S.org.distanceToSquared(org) > 64) { S.on = true; S.h = h; S.v = v; S.r = r; S.org = org.clone(); }
    S.org.copy(org); const dh = wrap(h - S.h), dv = v - S.v, q = man ? 14 : Math.min(3.2, Math.abs(dh) * 7); S.h = wrap(S.h + clamp(dh, -q * real, q * real)); S.v += clamp(dv, -1, 1) * Math.min(1, 1.7 * real / Math.max(1e-4, Math.min(1, Math.abs(dv))));
    const c = Math.cos(S.v); sd.set(-Math.sin(S.h) * c, Math.sin(S.v), -Math.cos(S.h) * c); const want = Math.max(r, 5.5), g = G.physics.raycast(org, sd, want + SKIN, skip), free = g ? Math.max(2.4, g.distance - SKIN) : want; S.r = free < S.r ? Math.max(free, S.r - 30 * real) : S.r + (free - S.r) * (1 - Math.exp(-3.2 * real));
    at.copy(org).addScaledVector(sd, S.r); const k = clamp(S.r / 8, .15, 1); look.x = org.x + (look.x - org.x) * k; look.z = org.z + (look.z - org.z) * k;
  }
  const cinema = createCinema(G);""")
r("      // ---- cinematic blend\n", "      if (boss) around(org, camPos, camLook, real, man); else S.on = false;\n      // ---- cinematic blend\n")
open(f, 'w').write(t)
