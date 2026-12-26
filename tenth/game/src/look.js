// THE LOOK BACK (Cleo, after Juno's law: not one second of it takes the stick from him). Behind every summit he flies. When a beacon has caught and the leap is long enough, the lens swings round him in the air
// and he sees for the first time what he has done: the fire behind him, and his own leaps as a string of light, all the way down the valley. It is behind him again .8 s before the foot comes.
// Where he would come down hard it is there 1.6 s before, so that he sees the red teeth in time (Dov).
// A short leap: no look back, not earned this time. Any press sends the lens home at once, and that press is no mistake. The air runs at half the time meanwhile; the light itself does not wait (G.looking).
import { height } from './hill.js';
export default function create(G) {
  const T = G.THREE, V = T.Vector3, way = [], over = { pos: new V(), look: new V(), k: 0 }, sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }; let want = 0, on = false, s = 0, b = null, home = false, side = 1, told = 0, stood = 0;
  const LEAP = 1.7, BACK = .8, HARD = 1.6, IN = .55, OUT = .42;
  G.events.on('beacon', e => { if (!e.last && !G.params.has('nolook')) { b = e; want = 4; } }); G.events.on('fall', () => { home = true; }); G.events.on('step', () => { home = true; });
  return { get on() { return on; }, over, clear() { way.length = 0; want = 0; on = false; s = 0; over.k = 0; G.looking = false; },
    frame(dt, real) {
      const F = G.run, L = way[way.length - 1]; if (!L || Math.hypot(F.x - L.x, F.z - L.z) > 8) { way.push({ x: F.x, y: F.y, z: F.z }); if (way.length > 60) way.shift(); } if (G.lens && G.lens.over !== over) G.lens.over = over;
      if (want > 0 && !on) { want -= dt; if (Math.hypot(F.x - b.x, F.z - b.z) > 80) want = 0;   /* further away the fire is only a dot: not worth a turn */ if (F.push > 0 && F.air > .05) { const L = F.look(), t = L.t; if (t >= LEAP + (G.answer?.risk?.(L) ? HARD - BACK + .4 : 0)) { on = true; home = false; want = 0; s = 0; stood = 0; told = F.told; side = -(Math.sin(F.dir) * (b.z - F.z) + Math.cos(F.dir) * (b.x - F.x)) > 0 ? 1 : -1; } } }
      if (!on) return; stood += real; const land = F.look(), left = land.t, back = G.answer?.risk?.(land) ? HARD : BACK; if (stood > .25 && !home && G.input?.foot.pressed) { home = true; F.told = told; } if (left < back + OUT * .5 || F.air < .02) home = true;
      s += home ? -real / OUT : real / IN; s = Math.min(1, s); if (s <= 0) { on = false; over.k = 0; G.looking = false; G.time.scale = 1; return; } G.looking = !home; G.time.scale = home ? 1 - .5 * sm(s) : 1 - .5 * sm(s);
      // from behind him, round his side, to in front of him; he stays in the picture, small on one side, the way he came fills the rest
      const tall = G.camera.aspect < 1 ? 1.35 : 1, u = sm(s), a = F.dir + Math.PI * (1 - u) * side, D = (10 - 2.2 * u) * tall, w = way[Math.max(0, way.length - 24)] || F, x = F.x + Math.sin(a) * D + Math.cos(F.dir) * 2.6 * u * side, z = F.z - Math.cos(a) * D + Math.sin(F.dir) * 2.6 * u * side;
      over.pos.set(x, Math.max(F.y + 3.2 * tall + 5.2 * u, height(x, z) + 1.6), z); over.look.set(F.x, F.y + 1.2, F.z); const dx = w.x - F.x, dz = w.z - F.z, l = Math.hypot(dx, dz) || 1, q = sm((u - .35) / .65), m = Math.min(l, 40); over.look.x += dx / l * m * q; over.look.z += dz / l * m * q; over.look.y += ((w.y - F.y) / l * m * .8 - .5) * q; over.k = sm(s / .35);
    } };
}
